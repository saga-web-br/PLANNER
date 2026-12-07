namespace SagaPlanner_API.Application.DTOs.Wms
{
    /// <summary>
    /// Item da resposta da rota GET api/integracao/ConsultaSituacaoPedidoYms do SAGA WMS (?codigoSite=&amp;agendamentos=1,2,3).
    /// Um por agendamento consultado. A chave é o código do agendamento na portaria do WMS: o IdAgendamento enviado na confirmação.
    /// </summary>
    /// <param name="CodigoSituacaoAgendamento">Situação do agendamento na portaria do WMS. Nula quando não foi encontrado: o motivo vem em Mensagem.</param>
    /// <param name="CodigoSituacaoExecucao">Situação do lote das ordens do agendamento no WMS. Nula sem ordem ligada ou sem lote.</param>
    /// <param name="Concluido">Lote finalizado no WMS, com ou sem ocorrência.</param>
    public record SituacaoAgendamentoYmsDTO(
        string IdAgendamento,
        DateTime? DataAgendamento,
        int? CodigoSituacaoAgendamento,
        string? SituacaoAgendamento,
        int? CodigoSituacaoExecucao,
        string? SituacaoExecucao,
        bool Concluido,
        string? Mensagem);
}
