export enum TipoCarga {
    Carga = 1,
    Descarga = 2,
}

export enum TipoLocalCargaEspera {
  Espera = 0,
  Carga = 1,
}

export enum TipoOperacao {
  Entrada = 1,
  Saida = 2,
  Interno = 3
}

export enum SituacaoAgendamento
{
    AguardandoConfirmacao = 1,
    Cancelado = 3,
    Aguardando = 4,
    EmAtendimento = 5,
    Finalizado = 6,
}

export function situacaoTexto(situacao: SituacaoAgendamento) {
    switch (situacao) {
      case SituacaoAgendamento.AguardandoConfirmacao:
        return "Aguardando Confirmação";
      case SituacaoAgendamento.Cancelado:
        return "Cancelado";
      case SituacaoAgendamento.Aguardando:
        return "Aguardando";
      case SituacaoAgendamento.EmAtendimento:
        return "Em Atendimento";
      case SituacaoAgendamento.Finalizado:
        return "Finalizado";
    }
  }