import { format } from "date-fns";

/** Valor de select para rota/fluxo: todos, só os sem definição, ou um id. */
export const TODOS = "todos";
export const SEM = "sem";
export type FiltroReferencia = typeof TODOS | typeof SEM | `${number}`;

export interface OpcaoOrdenacao {
  valor: string;
  rotulo: string;
  orderBy: string;
  ascendente: boolean;
}

/** Campos aceitos pelo `OrderBy` da API (OrdemRepository.AplicarOrdenacao). */
export const ORDENACOES: OpcaoOrdenacao[] = [
  { valor: "data-desc", rotulo: "Data · mais recentes", orderBy: "data", ascendente: false },
  { valor: "data-asc", rotulo: "Data · mais antigas", orderBy: "data", ascendente: true },
  { valor: "peso-desc", rotulo: "Peso · maior", orderBy: "peso", ascendente: false },
  { valor: "peso-asc", rotulo: "Peso · menor", orderBy: "peso", ascendente: true },
  { valor: "volume-desc", rotulo: "Volumes · maior", orderBy: "numerovolume", ascendente: false },
  { valor: "valor-desc", rotulo: "Valor · maior", orderBy: "valor", ascendente: false },
  { valor: "numero-asc", rotulo: "Número", orderBy: "numero", ascendente: true },
];

export interface FiltrosPedidos {
  rota: FiltroReferencia;
  fluxo: FiltroReferencia;
  somenteAtrasados: boolean;
  dataInicio: Date | null;
  dataFim: Date | null;
  ordenacao: string;
}

/** Ordenação padrão igual à da API (data, mais recentes primeiro). */
export const FILTROS_INICIAIS: FiltrosPedidos = {
  rota: TODOS,
  fluxo: TODOS,
  somenteAtrasados: false,
  dataInicio: null,
  dataFim: null,
  ordenacao: ORDENACOES[0].valor,
};

/** Quantos filtros (fora a ordenação) estão restringindo a lista. */
export function contarFiltrosAtivos(f: FiltrosPedidos): number {
  return [f.rota !== TODOS, f.fluxo !== TODOS, f.somenteAtrasados, f.dataInicio !== null].filter(Boolean)
    .length;
}

const dataApi = (data: Date) => format(data, "yyyy-MM-dd");

/** Traduz o estado da tela para os parâmetros de `GET /Ordem` (FiltroOrdemDTO). */
export function paraParametros(f: FiltrosPedidos) {
  const ordenacao = ORDENACOES.find((o) => o.valor === f.ordenacao) ?? ORDENACOES[0];
  return {
    semRota: f.rota === SEM || undefined,
    idcRota: f.rota !== TODOS && f.rota !== SEM ? Number(f.rota) : undefined,
    semFluxo: f.fluxo === SEM || undefined,
    idcFluxoOperacao: f.fluxo !== TODOS && f.fluxo !== SEM ? Number(f.fluxo) : undefined,
    somenteAtrasadas: f.somenteAtrasados || undefined,
    dataInicio: f.dataInicio ? dataApi(f.dataInicio) : undefined,
    dataFim: f.dataFim ? dataApi(f.dataFim) : f.dataInicio ? dataApi(f.dataInicio) : undefined,
    orderBy: ordenacao.orderBy,
    ascendente: ordenacao.ascendente,
  };
}

export type ParametrosFiltro = ReturnType<typeof paraParametros>;
