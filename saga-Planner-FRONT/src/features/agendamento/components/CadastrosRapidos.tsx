import { useCallback, useEffect, useState } from "react";
import { Dialog as MuiDialog, DialogContent as MuiDialogContent, DialogTitle as MuiDialogTitle } from "@mui/material";
import { isAxiosError } from "axios";
import { toast } from "react-toastify";
import MotoristaModal, {
  initialMotoristaState,
  type IMotorista,
} from "@/pages/cadastros/motoristas/MotoristasModal";
import { OrdemModal } from "@/pages/cadastros/ordens/OrdemModal";
import { VeiculoForm } from "@/components/VeiculoForm/VeiculoForm";
import * as agendamentoApi from "../api";
import { mensagemDeErro } from "../erro";
import type {
  FluxoOperacao,
  IModelo,
  IRota,
  ISituacao,
  ITipo,
  ITransportadora,
  IVeiculo,
  LocalDTO,
  Ordem,
  Sessao,
} from "../types";

export type Cadastro = "pedido" | "veiculo" | "motorista";

interface CadastrosRapidosProps {
  aberto: Cadastro | null;
  onFechar: () => void;
  sessao: Sessao;
  transportadora: ITransportadora | null;
  transportadoras: ITransportadora[];
  fluxos: FluxoOperacao[];
  onCriado: (cadastro: Cadastro) => void;
}

/** Cadastro sem sair do agendamento, reaproveitando os formulários das telas de cadastro. */
export function CadastrosRapidos(p: CadastrosRapidosProps) {
  const idcTransportadora = p.transportadora?.idcTransportadora ?? 0;
  const concluir = (cadastro: Cadastro) => {
    p.onFechar();
    p.onCriado(cadastro);
  };

  return (
    <>
      {p.aberto === "pedido" && (
        <CadastroPedido {...p} idcTransportadora={idcTransportadora} onConcluir={() => concluir("pedido")} />
      )}
      {p.aberto === "veiculo" && (
        <CadastroVeiculo {...p} idcTransportadora={idcTransportadora} onConcluir={() => concluir("veiculo")} />
      )}
      <MotoristaModal
        open={p.aberto === "motorista"}
        onClose={p.onFechar}
        motorista={{ ...initialMotoristaState, idcTransportadora: idcTransportadora || undefined }}
        isEditing={false}
        transportadoras={p.transportadoras}
        onSubmit={async (motorista: IMotorista) => {
          try {
            await agendamentoApi.criarMotorista(motorista);
            toast.success("Motorista cadastrado com sucesso!");
            concluir("motorista");
          } catch (erro) {
            toast.error(mensagemDeErro(erro, "Erro ao cadastrar motorista."));
          }
        }}
      />
    </>
  );
}

type PropsCadastro = CadastrosRapidosProps & { idcTransportadora: number; onConcluir: () => void };

function CadastroPedido({ sessao, transportadoras, fluxos, idcTransportadora, onFechar, onConcluir }: PropsCadastro) {
  const [locais, setLocais] = useState<LocalDTO[]>([]);
  const [rotas, setRotas] = useState<IRota[]>([]);
  const [carregandoRotas, setCarregandoRotas] = useState(false);
  const [ordem] = useState<Ordem>(() => ({
    idcSite: sessao.idcSite,
    idcLoteWMS: 1,
    numero: "",
    data: new Date().toISOString().split("T")[0],
    idcTransportadora,
    peso: 0,
    numeroVolume: 0,
    quantidadeSKU: 0,
    valor: 0,
    tipoOperacao: 1,
    observacao: "",
    numeroAgrupamento: "",
    status: 1,
  }));

  const carregarRotas = useCallback(async (idc: number) => {
    if (!idc) return setRotas([]);
    setCarregandoRotas(true);
    try {
      setRotas(await agendamentoApi.listarRotasTransportadora(idc));
    } catch (erro) {
      setRotas([]);
      toast.error(mensagemDeErro(erro, "Erro ao carregar rotas."));
    } finally {
      setCarregandoRotas(false);
    }
  }, []);

  useEffect(() => {
    agendamentoApi
      .listarLocais(sessao.idcSite)
      .then(setLocais)
      .catch((erro) => toast.error(mensagemDeErro(erro, "Erro ao carregar locais.")));
    carregarRotas(idcTransportadora);
  }, [sessao.idcSite, idcTransportadora, carregarRotas]);

  const salvar = async (nova: Ordem) => {
    try {
      await agendamentoApi.criarOrdem(nova);
      toast.success("Pedido cadastrado com sucesso!");
      onConcluir();
      return true;
    } catch (erro) {
      if (isAxiosError(erro) && erro.response?.status === 409) {
        toast.warn(mensagemDeErro(erro, "Já existe um pedido com este número."));
      } else {
        toast.error(mensagemDeErro(erro, "Erro ao cadastrar pedido."));
      }
      return false;
    }
  };

  return (
    <OrdemModal
      open
      onClose={onFechar}
      ordem={ordem}
      isEditing={false}
      onSave={salvar}
      transportadoras={transportadoras}
      locais={locais}
      fluxosOperacao={fluxos}
      rotas={rotas}
      loadingRotas={carregandoRotas}
      carregarRotas={carregarRotas}
    />
  );
}

function CadastroVeiculo({ sessao, transportadoras, idcTransportadora, onFechar, onConcluir }: PropsCadastro) {
  // null = ainda carregando. O VeiculoForm só lê `tipos` na montagem, então só é montado com os dados prontos.
  const [tipos, setTipos] = useState<ITipo[] | null>(null);
  const [situacoes, setSituacoes] = useState<ISituacao[]>([]);
  const [modelos, setModelos] = useState<IModelo[]>([]);
  const [idTipo, setIdTipo] = useState<number | null>(null);

  useEffect(() => {
    Promise.all([agendamentoApi.listarTiposVeiculo(), agendamentoApi.listarSituacoesVeiculo()])
      .then(([listaTipos, listaSituacoes]) => {
        setTipos(listaTipos);
        setSituacoes(listaSituacoes);
      })
      .catch((erro) => {
        setTipos([]);
        toast.error(mensagemDeErro(erro, "Erro ao carregar dados do veículo."));
      });
  }, []);

  useEffect(() => {
    if (!idTipo) return;
    agendamentoApi
      .listarModelosVeiculo(idTipo)
      .then(setModelos)
      .catch((erro) => toast.error(mensagemDeErro(erro, "Erro ao carregar modelos.")));
  }, [idTipo]);

  const [veiculo] = useState(
    () =>
      ({
        idcTipoVeiculo: 0,
        idcModeloVeiculo: 0,
        idcTransportadora,
        idcSituacaoVeiculo: 1,
        placaVeiculo: "",
        codigoBrr: "",
        anoFabricacao: new Date().getFullYear().toString(),
        anoModelo: new Date().getFullYear().toString(),
        pesoTara: 0,
        siglaUF: "MG",
        cor: "",
        nomeTipoVeiculo: "",
        nomeModeloVeiculo: "",
        nomeTransportadora: "",
        nomeSituacaoVeiculo: "",
      }) as IVeiculo,
  );

  const salvar = async (dados: Omit<IVeiculo, "idcVeiculo">) => {
    try {
      await agendamentoApi.criarVeiculo(dados, sessao.idEmpresa);
      toast.success("Veículo cadastrado com sucesso!");
      onConcluir();
    } catch (erro) {
      toast.error(mensagemDeErro(erro, "Erro ao cadastrar veículo."));
    }
  };

  return (
    <MuiDialog open onClose={onFechar} maxWidth="md" fullWidth>
      <MuiDialogTitle sx={{ fontWeight: "bold" }}>Cadastrar veículo</MuiDialogTitle>
      <MuiDialogContent>
        {tipos === null ? (
          <p className="tw:py-8 tw:text-center tw:text-sm tw:text-muted-foreground">Carregando…</p>
        ) : (
          <VeiculoForm
            veiculo={veiculo}
            onSubmit={salvar}
            onCancel={onFechar}
            tipos={tipos}
            modelos={modelos}
            situacoes={situacoes}
            transportadoras={transportadoras}
            setIdTipoVeiculoSelecionado={setIdTipo}
          />
        )}
      </MuiDialogContent>
    </MuiDialog>
  );
}
