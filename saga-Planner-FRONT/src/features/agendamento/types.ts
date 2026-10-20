import type {
  Agendamento,
  AgendamentoResponseDTO,
  LocalDTO,
  Motorista,
  Ordem,
} from "@/interfaces/agendamento";
import type {
  IModelo,
  ISituacao,
  ITipo,
  ITransportadora,
  IVeiculo,
} from "@/interfaces/veiculo";
import type { ISite } from "@/interfaces/site";
import type { IRota } from "@/interfaces/rota";

export type {
  Agendamento,
  AgendamentoResponseDTO,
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
};

/** Valores de `Ordem.tipoOperacao` e `Agendamento.idcTipoPedido`. */
export const TipoOperacao = {
  Carga: 1,
  Descarga: 2,
} as const;
export type TipoOperacao = (typeof TipoOperacao)[keyof typeof TipoOperacao];

export const ROTULO_TIPO_OPERACAO: Record<TipoOperacao, string> = {
  [TipoOperacao.Carga]: "Carga",
  [TipoOperacao.Descarga]: "Descarga",
};

/** Perfis de `idTipoUsuario`: operador do CD escolhe a transportadora; transportadora tem a sua fixa. */
export const PerfilUsuario = {
  OperadorCD: 1,
  Transportadora: 2,
} as const;

/** `Agendamento.situacaoAgendamento` atribuída a um agendamento recém-criado. */
export const SITUACAO_AGUARDANDO_CONFIRMACAO = 1;

export interface FluxoOperacao {
  idcFluxoOperacao: number;
  nomeFluxoOperacao: string;
}

export interface Sessao {
  idcSite: number;
  idEmpresa: number;
  idUsuario: number;
  idTipoUsuario: number;
  /** Só preenchido para o perfil Transportadora. */
  idTransportadora: number | null;
}

export interface Totais {
  pedidos: number;
  peso: number;
  volumes: number;
  valor: number;
  sku: number;
}

export type ChaveLimite = "peso" | "volumes" | "pedidos" | "valor";

export interface UsoCapacidade {
  chave: ChaveLimite;
  rotulo: string;
  atual: number;
  /** `null` quando o modelo do veículo não tem esse limite cadastrado. */
  limite: number | null;
  excedido: boolean;
}

/** Rota ou fluxo encontrado entre os pedidos selecionados, com quantos pedidos o usam. */
export interface OpcaoAgrupada {
  id: number;
  nome: string;
  quantidade: number;
}

/**
 * Como rota/fluxo se resolve para um agendamento (é um só por agendamento):
 * - `unica`: os pedidos apontam para uma só (pedidos sem nenhuma herdam essa).
 * - `divergente`: pedidos com mais de uma; o usuário escolhe entre elas.
 * - `ausente`: nenhum pedido tem; o usuário escolhe do cadastro.
 */
export type Resolucao =
  | { status: "unica"; opcao: OpcaoAgrupada }
  | { status: "divergente"; opcoes: OpcaoAgrupada[] }
  | { status: "ausente" };

export type MotivoIndisponivel = "fora-expediente" | "almoco" | "passado";

export interface Slot {
  hora: string;
  motivo: MotivoIndisponivel | null;
}

export interface Pendencia {
  id: string;
  mensagem: string;
}
