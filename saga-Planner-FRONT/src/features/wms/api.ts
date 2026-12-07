import api from "@/services/api";

/** Valores de `ResultadoWms.situacao`. */
export const SituacaoRespostaWms = {
  /** O site não tem conector: nada foi enviado. */
  NaoConfigurado: 0,
  Sucesso: 1,
  CredencialRecusada: 2,
  Falha: 3,
} as const;

/** Valores de `AgendamentoResponseDTO.situacaoWms`. Nulo: site sem conector. */
export const SituacaoAvisoWms = {
  Pendente: 1,
  Avisado: 2,
} as const;

export interface ResultadoWms {
  situacao: (typeof SituacaoRespostaWms)[keyof typeof SituacaoRespostaWms];
  mensagem: string | null;
}

export interface ConectorWms {
  url: string | null;
  usuario: string | null;
  /** A senha nunca vem do servidor: só se sabe se existe uma gravada. */
  temSenha: boolean;
}

export interface ConectorWmsEntrada {
  url: string;
  usuario: string;
  /** Em branco, mantém a senha gravada. */
  senha: string;
}

/** Acima dos 30 s que a API espera pelo WMS, para o motivo da falha chegar à tela. */
export const TEMPO_LIMITE_WMS = 45000;

export async function obterConector(idcSite: number) {
  const { data } = await api.get<ConectorWms>(`/Site/${idcSite}/wms`);
  return data;
}

export async function salvarConector(idcSite: number, conector: ConectorWmsEntrada) {
  await api.put(`/Site/${idcSite}/wms`, conector);
}

export async function testarConector(idcSite: number, conector: ConectorWmsEntrada) {
  const { data } = await api.post<ResultadoWms>(`/Site/${idcSite}/wms/testar`, conector, {
    timeout: TEMPO_LIMITE_WMS,
  });
  return data;
}

export interface SituacaoPedidoWms {
  numeroPedido: string;
  /** Situação da ordem no WMS. Nula quando o pedido não foi encontrado: o motivo vem em `mensagem`. */
  situacao: string | null;
  /** Ordem fechada no WMS, com ou sem ocorrência. */
  concluido: boolean;
  numeroLote: number | null;
  mensagem: string | null;
}

export interface SituacaoAgendamentoWms {
  idcAgendamento: number;
  idcLocal: number;
  /** Todas as ordens do agendamento estão concluídas no WMS. */
  concluido: boolean;
  pedidos: SituacaoPedidoWms[];
}

export interface SituacaoDocasWms extends ResultadoWms {
  /** Veículos em atendimento nas docas. Agendamento sem ordem não aparece. */
  agendamentos: SituacaoAgendamentoWms[];
}

/** Situação no WMS dos veículos em atendimento nas docas do site. */
export async function consultarSituacaoDocas(idcSite: number) {
  const { data } = await api.get<SituacaoDocasWms>("/Agendamento/situacao-wms", {
    params: { idcSite },
    timeout: TEMPO_LIMITE_WMS,
  });
  return data;
}

/** Reenvia ao WMS o aviso de um agendamento já salvo. */
export async function reenviarAviso(idcAgendamento: number) {
  const { data } = await api.post<ResultadoWms>(`/Agendamento/${idcAgendamento}/wms`, null, {
    timeout: TEMPO_LIMITE_WMS,
  });
  return data;
}
