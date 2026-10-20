import { useCallback, useMemo, useState } from "react";
import * as agendamentoApi from "../api";
import { mensagemDeErro } from "../erro";
import { paraISOLocal, resolverFluxo, resolverRota } from "../regras";
import {
  SITUACAO_AGUARDANDO_CONFIRMACAO,
  type Agendamento,
  type FluxoOperacao,
  type IRota,
  type ITransportadora,
  type IVeiculo,
  type Motorista,
  type OpcaoAgrupada,
  type Ordem,
  type Resolucao,
  type Sessao,
  type TipoOperacao,
} from "../types";

interface Parametros {
  sessao: Sessao;
  transportadora: ITransportadora | null;
  veiculo: IVeiculo | null;
  motorista: Motorista | null;
  ordens: Ordem[];
  tipo: TipoOperacao;
  fluxos: FluxoOperacao[];
  dataHora: Date | null;
  onSucesso: () => void;
}

/** Opções que o usuário pode escolher para rota/fluxo, conforme a resolução. */
function opcoesParaEscolha<T>(
  resolucao: Resolucao,
  cadastro: T[],
  mapear: (item: T) => OpcaoAgrupada,
): OpcaoAgrupada[] {
  if (resolucao.status === "unica") return [resolucao.opcao];
  if (resolucao.status === "divergente") return resolucao.opcoes;
  return cadastro.map(mapear);
}

const idInicial = (opcoes: OpcaoAgrupada[]) => opcoes[0]?.id ?? null;

/**
 * Revisão final: resolve rota e fluxo (um de cada por agendamento) e cria o agendamento.
 * Mesma semântica da tela legada, num único passo no lugar de diálogos em sequência.
 */
export function useConfirmacaoAgendamento(p: Parametros) {
  const [aberto, setAberto] = useState(false);
  const [rotasTransportadora, setRotasTransportadora] = useState<IRota[]>([]);
  const [carregandoRotas, setCarregandoRotas] = useState(false);
  const [rotaId, setRotaId] = useState<number | null>(null);
  const [fluxoId, setFluxoId] = useState<number | null>(null);
  const [observacao, setObservacao] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const resolucaoRota = useMemo(() => resolverRota(p.ordens), [p.ordens]);
  const resolucaoFluxo = useMemo(() => resolverFluxo(p.ordens, p.fluxos), [p.ordens, p.fluxos]);

  const opcoesRota = useMemo(
    () =>
      opcoesParaEscolha(resolucaoRota, rotasTransportadora, (r) => ({
        id: r.idcRota,
        nome: r.nomeRota,
        quantidade: 0,
      })),
    [resolucaoRota, rotasTransportadora],
  );
  const opcoesFluxo = useMemo(
    () =>
      opcoesParaEscolha(resolucaoFluxo, p.fluxos, (f) => ({
        id: f.idcFluxoOperacao,
        nome: f.nomeFluxoOperacao,
        quantidade: 0,
      })),
    [resolucaoFluxo, p.fluxos],
  );

  const abrir = useCallback(async () => {
    setErro(null);
    setFluxoId(idInicial(opcoesFluxo));
    setAberto(true);

    if (resolucaoRota.status !== "ausente") {
      setRotaId(idInicial(opcoesRota));
      return;
    }
    // Nenhum pedido tem rota: oferece as rotas cadastradas da transportadora.
    setRotaId(null);
    if (!p.transportadora) return;
    setCarregandoRotas(true);
    try {
      const rotas = await agendamentoApi.listarRotasTransportadora(
        p.transportadora.idcTransportadora,
      );
      setRotasTransportadora(rotas);
      setRotaId(rotas[0]?.idcRota ?? null);
    } catch (e) {
      setRotasTransportadora([]);
      setErro(mensagemDeErro(e, "Erro ao carregar rotas da transportadora."));
    } finally {
      setCarregandoRotas(false);
    }
  }, [opcoesFluxo, opcoesRota, resolucaoRota.status, p.transportadora]);

  const fechar = useCallback(() => {
    if (!enviando) setAberto(false);
  }, [enviando]);

  const confirmar = useCallback(async () => {
    if (!p.veiculo || !p.transportadora || !p.dataHora || p.ordens.length === 0) return;
    if (!rotaId) {
      setErro("Selecione a rota do agendamento.");
      return;
    }
    if (!fluxoId) {
      setErro("Selecione o fluxo de operação do agendamento.");
      return;
    }

    const agendamento: Agendamento = {
      idcAgendamento: 0,
      idcSite: p.sessao.idcSite,
      codigoAgendamento: `AGD-${Date.now()}`,
      data: paraISOLocal(p.dataHora),
      observacao,
      idcVeiculo: p.veiculo.idcVeiculo,
      idcMotorista: p.motorista?.idcMotorista,
      idcTransportadora: p.transportadora.idcTransportadora,
      situacaoAgendamento: SITUACAO_AGUARDANDO_CONFIRMACAO,
      idcTipoPedido: p.tipo,
      idcOrdens: p.ordens.map((o) => o.idcOrdem!).filter(Boolean),
      idcRota: rotaId,
      idcFluxoOperacao: fluxoId,
      IDCUsuarioCriacao: p.sessao.idUsuario,
    };

    setEnviando(true);
    setErro(null);
    try {
      await agendamentoApi.criarAgendamento(agendamento);
      setAberto(false);
      setObservacao("");
      p.onSucesso();
    } catch (e) {
      setErro(mensagemDeErro(e, "Erro ao agendar."));
    } finally {
      setEnviando(false);
    }
  }, [p, rotaId, fluxoId, observacao]);

  return {
    aberto,
    abrir,
    fechar,
    confirmar,
    enviando,
    erro,
    observacao,
    setObservacao,
    rota: {
      resolucao: resolucaoRota,
      opcoes: opcoesRota,
      selecionada: rotaId,
      selecionar: setRotaId,
      carregando: carregandoRotas,
    },
    fluxo: {
      resolucao: resolucaoFluxo,
      opcoes: opcoesFluxo,
      selecionada: fluxoId,
      selecionar: setFluxoId,
      carregando: false,
    },
  };
}

export type ConfirmacaoAgendamento = ReturnType<typeof useConfirmacaoAgendamento>;
