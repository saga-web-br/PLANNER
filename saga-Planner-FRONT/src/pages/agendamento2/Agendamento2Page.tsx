import { useCallback, useMemo, useState } from "react";
import { toast } from "react-toastify";
import Navbar from "@/components/Navbar/Navbar";
import { PageHeader } from "@/components/PageHeader";
import { TooltipProvider } from "@/components/ui/tooltip";
import { listarOrdensDoAgrupamento, type AgendamentoCriado } from "@/features/agendamento/api";
import { BarraAgendamento } from "@/features/agendamento/components/BarraAgendamento";
import { BarraFiltros } from "@/features/agendamento/components/BarraFiltros";
import { BotaoPreencher } from "@/features/agendamento/components/BotaoPreencher";
import { CadastrosRapidos, type Cadastro } from "@/features/agendamento/components/CadastrosRapidos";
import { DialogConfirmacao } from "@/features/agendamento/components/DialogConfirmacao";
import { LinhaRecursos } from "@/features/agendamento/components/LinhaRecursos";
import { PainelCapacidade } from "@/features/agendamento/components/PainelCapacidade";
import { PainelDisponibilidade } from "@/features/agendamento/components/PainelDisponibilidade";
import { TabelaPedidos } from "@/features/agendamento/components/TabelaPedidos";
import { useAgenda } from "@/features/agendamento/hooks/useAgenda";
import { useConfirmacaoAgendamento } from "@/features/agendamento/hooks/useConfirmacaoAgendamento";
import { useFiltrosPedidos } from "@/features/agendamento/hooks/useFiltrosPedidos";
import { useHorario } from "@/features/agendamento/hooks/useHorario";
import { useOrdensPendentes } from "@/features/agendamento/hooks/useOrdensPendentes";
import { usePreenchimentoAutomatico } from "@/features/agendamento/hooks/usePreenchimentoAutomatico";
import { useRecursos } from "@/features/agendamento/hooks/useRecursos";
import { useReferencias } from "@/features/agendamento/hooks/useReferencias";
import { useSelecaoOrdens } from "@/features/agendamento/hooks/useSelecaoOrdens";
import { calcularUsoCapacidade, listarPendencias } from "@/features/agendamento/regras";
import { lerSessao } from "@/features/agendamento/sessao";
import { PerfilUsuario, TipoOperacao, type ITransportadora } from "@/features/agendamento/types";
import { DialogAvisoWms } from "@/features/wms/DialogAvisoWms";
import { SituacaoRespostaWms } from "@/features/wms/api";
import { useAvisoWms } from "@/features/wms/useAvisoWms";

/** Em teste: os totalizadores estão no rodapé; o card Resumo da seleção fica oculto (não removido). */
const MOSTRAR_RESUMO_SELECAO = false;

export default function Agendamento2Page() {
  const sessao = useMemo(lerSessao, []);
  const referencias = useReferencias(sessao);
  const recursos = useRecursos(sessao, referencias.transportadoras);
  const [tipo, setTipo] = useState<TipoOperacao>(TipoOperacao.Carga);
  const [cadastro, setCadastro] = useState<Cadastro | null>(null);

  const idcTransportadora = recursos.transportadora?.idcTransportadora ?? null;
  const filtrosPedidos = useFiltrosPedidos(idcTransportadora);
  const ordens = useOrdensPendentes({
    idcSite: sessao.idcSite,
    idcTransportadora,
    tipo,
    filtros: filtrosPedidos.filtros,
  });
  // Agrupamento vai inteiro: busca os pendentes dele em todas as páginas, ignorando os filtros da tela.
  const buscarAgrupamento = useCallback(
    async (numeroAgrupamento: string) =>
      idcTransportadora === null
        ? []
        : listarOrdensDoAgrupamento({
            idcSite: sessao.idcSite,
            idcTransportadora,
            tipoOperacao: tipo,
            numeroAgrupamento,
          }),
    [sessao.idcSite, idcTransportadora, tipo],
  );
  const selecao = useSelecaoOrdens(buscarAgrupamento);
  const preenchimento = usePreenchimentoAutomatico({
    idcSite: sessao.idcSite,
    idcTransportadora,
    tipo,
    filtros: filtrosPedidos.filtros,
    veiculo: recursos.veiculo,
    selecionadas: selecao.ordens,
    onAdicionar: (adicionadas) => selecao.definirVarias(adicionadas, true),
  });
  const horario = useHorario(referencias.site);
  const agenda = useAgenda({ idcSite: sessao.idcSite, idcTransportadora, dia: horario.dia, tipo });

  const usoCapacidade = useMemo(
    () => calcularUsoCapacidade(selecao.totais, recursos.veiculo),
    [selecao.totais, recursos.veiculo],
  );
  const pendencias = useMemo(
    () =>
      listarPendencias({
        temTransportadora: idcTransportadora !== null,
        veiculo: recursos.veiculo,
        motorista: recursos.motorista,
        quantidadeSelecionada: selecao.ordens.length,
        usoCapacidade,
        dataHora: horario.dataHora,
        motivoHorario: horario.motivo,
      }),
    [idcTransportadora, recursos.veiculo, recursos.motorista, selecao.ordens.length, usoCapacidade, horario.dataHora, horario.motivo],
  );

  const aviso = useAvisoWms(agenda.recarregar);

  const aoAgendar = useCallback((criado: AgendamentoCriado) => {
    toast.success(
      criado.wms?.situacao === SituacaoRespostaWms.Sucesso
        ? "Agendamento realizado e WMS avisado!"
        : "Agendamento realizado com sucesso!",
    );
    selecao.limpar();
    horario.limparHora();
    ordens.recarregar();
    agenda.recarregar();
    aviso.tratar(criado, criado.wms);
  }, [selecao, horario, ordens, agenda, aviso]);

  const confirmacao = useConfirmacaoAgendamento({
    sessao,
    transportadora: recursos.transportadora,
    veiculo: recursos.veiculo,
    motorista: recursos.motorista,
    ordens: selecao.ordens,
    tipo,
    fluxos: referencias.fluxos,
    dataHora: horario.dataHora,
    avisaWms: referencias.site?.temConectorWms ?? false,
    onSucesso: aoAgendar,
  });

  // Um agendamento tem pedidos de um só tipo e de uma só transportadora.
  const trocarTipo = (novo: TipoOperacao) => {
    setTipo(novo);
    selecao.limpar();
  };
  const trocarTransportadora = (nova: ITransportadora | null) => {
    recursos.selecionarTransportadora(nova);
    selecao.limpar();
  };

  const aoCadastrar = (tipoCadastro: Cadastro) => {
    if (tipoCadastro === "pedido") ordens.recarregar();
    if (tipoCadastro === "veiculo") recursos.recarregarVeiculos();
    if (tipoCadastro === "motorista") referencias.recarregarMotoristas();
  };

  return (
    <TooltipProvider>
      <div className="tw:flex tw:h-screen tw:overflow-hidden">
        <Navbar />
        <div className="tw:flex tw:min-w-0 tw:flex-1 tw:flex-col tw:overflow-hidden">
          <PageHeader title="Cadastro de Agendamentos" />

          {/* Painel sólido: o fundo da aplicação é uma imagem, cards soltos sobre ela ficam ilegíveis. */}
          <div className="ui-shadcn tw:m-2 tw:flex tw:min-h-0 tw:flex-1 tw:flex-col tw:overflow-hidden tw:rounded-xl tw:bg-muted tw:shadow-lg tw:sm:m-4 tw:sm:mt-3">
            <main className="tw:flex tw:flex-1 tw:flex-col tw:gap-4 tw:overflow-y-auto tw:p-4">
              <LinhaRecursos
                transportadoras={referencias.transportadoras}
                transportadora={recursos.transportadora}
                transportadoraFixa={recursos.transportadoraFixa}
                onTransportadora={trocarTransportadora}
                veiculos={recursos.veiculos}
                veiculo={recursos.veiculo}
                carregandoVeiculos={recursos.carregandoVeiculos}
                onVeiculo={recursos.selecionarVeiculo}
                onNovoVeiculo={() => setCadastro("veiculo")}
                motoristas={referencias.motoristas}
                motorista={recursos.motorista}
                onMotorista={recursos.selecionarMotorista}
                onNovoMotorista={() => setCadastro("motorista")}
              />

              <div className="tw:grid tw:items-start tw:gap-4 tw:xl:grid-cols-[minmax(0,1fr)_380px]">
                <TabelaPedidos
                  habilitada={idcTransportadora !== null}
                  tipo={tipo}
                  onTipo={trocarTipo}
                  ordens={ordens.ordens}
                    carregando={ordens.carregando}
                  fluxos={referencias.fluxos}
                  busca={ordens.busca}
                  onBuscar={ordens.buscar}
                  pagina={ordens.pagina}
                  totalPaginas={ordens.totalPaginas}
                  total={ordens.total}
                  porPagina={ordens.porPagina}
                  onPagina={ordens.irParaPagina}
                  onPorPagina={ordens.alterarPorPagina}
                  estaSelecionada={selecao.estaSelecionada}
                  onAlternar={selecao.alternar}
                  onDefinirVarias={selecao.definirVariasComAgrupamento}
                  onNovoPedido={() => setCadastro("pedido")}
                filtros={
                  <BarraFiltros
                    filtros={filtrosPedidos.filtros}
                    onAlterar={filtrosPedidos.alterar}
                    onLimpar={filtrosPedidos.limpar}
                    ativos={filtrosPedidos.ativos}
                    rotas={filtrosPedidos.rotas}
                    fluxos={referencias.fluxos}
                    desabilitada={idcTransportadora === null}
                    acao={
                      <BotaoPreencher
                        onPreencher={preenchimento.preencher}
                        preenchendo={preenchimento.preenchendo}
                        motivoIndisponivel={preenchimento.motivoIndisponivel}
                        quantidadeSelecionada={selecao.ordens.length}
                        onDesmarcarTodos={selecao.limpar}
                      />
                    }
                  />
                }
                />

                {/* sticky: a disponibilidade acompanha a rolagem quando a lista de pedidos é longa */}
              <aside className="tw:sticky tw:top-0 tw:flex tw:flex-col tw:gap-4">
                  <PainelDisponibilidade
                    site={referencias.site}
                    tipo={tipo}
                    dia={horario.dia}
                    onDia={horario.selecionarDia}
                    slots={horario.slots}
                    hora={horario.hora}
                    onHora={horario.selecionarHora}
                    motivoHora={horario.motivo}
                  agenda={agenda}
                  onReenviarWms={aviso.reenviar}
                />
                {MOSTRAR_RESUMO_SELECAO && (
                  <PainelCapacidade veiculo={recursos.veiculo} uso={usoCapacidade} totais={selecao.totais} />
                )}
                </aside>
              </div>
            </main>

            <BarraAgendamento
              totais={selecao.totais}
              uso={usoCapacidade}
              comVeiculo={recursos.veiculo !== null}
              dataHora={horario.dataHora}
              hora={horario.hora}
              pendencias={pendencias}
              onAgendar={confirmacao.abrir}
            />
          </div>
        </div>
      </div>

      <DialogConfirmacao
        confirmacao={confirmacao}
        transportadora={recursos.transportadora}
        veiculo={recursos.veiculo}
        motorista={recursos.motorista}
        tipo={tipo}
        totais={selecao.totais}
        dataHora={horario.dataHora}
        hora={horario.hora}
      />

      <DialogAvisoWms aviso={aviso} administrador={sessao.idTipoUsuario === PerfilUsuario.OperadorCD} />

      <CadastrosRapidos
        aberto={cadastro}
        onFechar={() => setCadastro(null)}
        sessao={sessao}
        transportadora={recursos.transportadora}
        transportadoras={referencias.transportadoras}
        fluxos={referencias.fluxos}
        onCriado={aoCadastrar}
      />
    </TooltipProvider>
  );
}
