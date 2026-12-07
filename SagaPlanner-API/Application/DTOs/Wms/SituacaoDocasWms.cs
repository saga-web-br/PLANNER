namespace SagaPlanner_API.Application.DTOs.Wms
{
    /// <summary>Pedido no formato do WMS, com o agendamento a que pertence.</summary>
    public record PedidoWmsDoAgendamento(long IdcAgendamento, PedidoAgendamentoYmsDTO Pedido);

    /// <summary>Situação no WMS dos veículos em atendimento nas docas de um site. Agendamento sem ordem não aparece.</summary>
    public record SituacaoDocasWms(SituacaoRespostaWms Situacao, string? Mensagem, List<SituacaoAgendamentoWms> Agendamentos);

    /// <param name="Concluido">Lote das ordens do agendamento finalizado no WMS.</param>
    /// <param name="Mensagem">Preenchida quando o WMS não encontrou o agendamento.</param>
    public record SituacaoAgendamentoWms(long IdcAgendamento, long IdcLocal, bool Concluido,
        string? SituacaoAgendamento, string? SituacaoExecucao, string? Mensagem);
}
