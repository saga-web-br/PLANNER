import api from "@/services/api";
import { TEMPO_LIMITE_WMS, type ResultadoWms } from "@/features/wms/api";
import type { ParametrosFiltro } from "./filtros";
import type { IMotorista } from "@/pages/cadastros/motoristas/MotoristasModal";
import type {
  Agendamento,
  ChaveLimite,
  AgendamentoResponseDTO,
  FluxoOperacao,
  IModelo,
  IRota,
  ISite,
  ISituacao,
  ITipo,
  ITransportadora,
  IVeiculo,
  LocalDTO,
  Motorista,
  Ordem,
} from "./types";

/** Status das ordens ainda não agendadas. */
const STATUS_ORDEM_PENDENTE = 1;

export interface FiltroOrdensPendentes {
  idcSite: number;
  idcTransportadora: number;
  tipoOperacao: number;
  pagina: number;
  quantidade: number;
  numero?: string;
  filtros: ParametrosFiltro;
}

export interface PaginaOrdens {
  ordens: Ordem[];
  total: number;
}

export async function listarTransportadoras(idEmpresa: number) {
  const { data } = await api.get<ITransportadora[]>("/Transportadora/", {
    params: { idcEmpresa: idEmpresa },
  });
  return data;
}

export async function buscarSite(idcSite: number) {
  const { data } = await api.get<ISite | null>("/Site/buscar-por-id", {
    params: { idcSite },
  });
  return data || null;
}

export async function listarFluxosOperacao(idEmpresa: number) {
  const { data } = await api.get<FluxoOperacao[]>("/FluxoOperacao", {
    params: { idEmpresa },
  });
  return data;
}

export async function listarMotoristas(idEmpresa: number) {
  const { data } = await api.get<Motorista[]>("/Motorista", {
    params: { idcEmpresa: idEmpresa },
  });
  return data;
}

/** Todos os veículos da transportadora, já com os limites do modelo. */
export async function listarVeiculos(idcTransportadora: number, idEmpresa: number) {
  const { data } = await api.get<IVeiculo[]>("/Veiculo", {
    params: { idcTransportadora, idcEmpresa: idEmpresa },
  });
  return data;
}

export async function listarRotasTransportadora(idcTransportadora: number) {
  const { data } = await api.get<IRota[]>("/Rota/porTransportadora", {
    params: { idcTransportadora },
  });
  return data;
}

export async function listarOrdensPendentes(
  filtro: FiltroOrdensPendentes,
): Promise<PaginaOrdens> {
  const response = await api.get<Ordem[]>("/Ordem/", {
    params: {
      idcSite: filtro.idcSite,
      idcTransportadora: filtro.idcTransportadora,
      tipoOperacao: filtro.tipoOperacao,
      statusCode: STATUS_ORDEM_PENDENTE,
      pagina: filtro.pagina,
      quantidade: filtro.quantidade,
      numero: filtro.numero || undefined,
      ...filtro.filtros,
    },
  });
  const ordens = Array.isArray(response.data) ? response.data : [];
  const totalHeader = Number(response.headers["x-total-count"]);
  return {
    ordens,
    total: Number.isFinite(totalHeader) && totalHeader > 0 ? totalHeader : ordens.length,
  };
}

/** Limite de pedidos de um agrupamento trazidos de uma vez (o agrupamento vai inteiro para a seleção). */
const LIMITE_ORDENS_AGRUPAMENTO = 500;

/**
 * Pedidos pendentes de um agrupamento, em todas as páginas e sem os filtros da tela:
 * o agrupamento vai inteiro. Só site, transportadora e tipo, que um agendamento exige iguais.
 */
export async function listarOrdensDoAgrupamento(filtro: {
  idcSite: number;
  idcTransportadora: number;
  tipoOperacao: number;
  numeroAgrupamento: string;
}): Promise<Ordem[]> {
  const response = await api.get<Ordem[]>("/Ordem/", {
    params: {
      idcSite: filtro.idcSite,
      idcTransportadora: filtro.idcTransportadora,
      tipoOperacao: filtro.tipoOperacao,
      statusCode: STATUS_ORDEM_PENDENTE,
      numeroAgrupamento: filtro.numeroAgrupamento,
      pagina: 1,
      quantidade: LIMITE_ORDENS_AGRUPAMENTO,
    },
  });
  return Array.isArray(response.data) ? response.data : [];
}

export type PrioridadePreenchimento = "antigas" | "peso" | "valor" | "tabela";

export interface PreenchimentoOrdens {
  idcSite: number;
  idcTransportadora: number;
  tipoOperacao: number;
  filtros: ParametrosFiltro;
  prioridade: PrioridadePreenchimento;
  limites: { pesoMax: number; volumeMax: number; ordemMax: number; valorMax: number };
  idcOrdensSelecionadas: number[];
}

export interface ResultadoPreenchimento {
  ordensAdicionadas: Ordem[];
  /** "peso" | "volumes" | "pedidos" | "valor", ou null se todas as ordens do filtro couberam. */
  limiteAtingido: ChaveLimite | null;
}

/** Marca, no servidor, as ordens do filtro que ainda cabem no veículo, na ordem da prioridade. */
export async function preencherOrdens(p: PreenchimentoOrdens) {
  const { data } = await api.post<ResultadoPreenchimento>("/Ordem/preencher", {
    idcSite: p.idcSite,
    filtro: {
      ...p.filtros,
      idcTransportadora: p.idcTransportadora,
      tipoOperacao: p.tipoOperacao,
      statusCode: STATUS_ORDEM_PENDENTE,
    },
    prioridade: p.prioridade,
    limites: p.limites,
    idcOrdensSelecionadas: p.idcOrdensSelecionadas,
  });
  return data;
}

/** Agendamentos ativos do site (o servidor já exclui finalizados e cancelados). */
export async function listarAgendamentos(idcSite: number, idcTransportadora?: number) {
  const { data } = await api.get<AgendamentoResponseDTO[]>("/Agendamento", {
    params: { idcSite, idcTransportadora },
  });
  return data;
}

/** Salva e, se o site tiver conector, avisa o WMS: `wms` diz se ele recebeu. O agendamento fica salvo de qualquer forma. */
export async function criarAgendamento(agendamento: Agendamento) {
  const { data } = await api.post<AgendamentoResponseDTO & { wms?: ResultadoWms | null }>(
    "/Agendamento",
    agendamento,
    { timeout: TEMPO_LIMITE_WMS },
  );
  return data;
}

export type AgendamentoCriado = Awaited<ReturnType<typeof criarAgendamento>>;

// --- Cadastros rápidos (reaproveitam os modais da tela legada) ---

export async function criarOrdem(ordem: Ordem) {
  await api.post("/Ordem", { ...ordem, data: new Date(ordem.data).toISOString() });
}

export async function criarVeiculo(veiculo: Omit<IVeiculo, "idcVeiculo">, idEmpresa: number) {
  await api.post("/Veiculo/cadastrarVeiculo", veiculo, { params: { idEmpresa } });
}

export async function criarMotorista(motorista: IMotorista) {
  await api.post("/motorista", motorista);
}

export async function listarTiposVeiculo() {
  const { data } = await api.get<ITipo[]>("/Veiculo/listar-tipos");
  return data;
}

export async function listarSituacoesVeiculo() {
  const { data } = await api.get<ISituacao[]>("/Veiculo/listar-situacoes");
  return data;
}

export async function listarModelosVeiculo(idcTipoVeiculo: number) {
  const { data } = await api.get<IModelo[]>("/Veiculo/listar-modelos", {
    params: { idcTipoVeiculo },
  });
  return data;
}

export async function listarLocais(idcSite: number) {
  const { data } = await api.get<LocalDTO[]>("/Locais/listar-locais", {
    params: { idcSite },
  });
  return data;
}
