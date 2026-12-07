namespace SagaPlanner_API.Application.DTOs.Wms
{
    /// <summary>Corpo da rota api/integracao/ConsultaSituacaoPedidoYms do SAGA WMS. Mesma chave da confirmação de agendamento.</summary>
    public record ConsultaSituacaoPedidoYmsDTO(string CodigoSite, List<PedidoAgendamentoYmsDTO> Pedidos);

    /// <summary>Item da resposta do WMS: um por pedido enviado, na mesma ordem.</summary>
    /// <param name="CodigoSituacao">Situação da ordem no WMS. Nula quando o pedido não foi encontrado: o motivo vem em Mensagem.</param>
    /// <param name="Concluido">Ordem fechada no WMS, com ou sem ocorrência.</param>
    public record SituacaoPedidoYmsDTO(
        string NumeroPedido,
        string? CodigoProprietario,
        int TipoOperacao,
        int? CodigoSituacao,
        string? Situacao,
        bool Concluido,
        long? NumeroLote,
        string? Mensagem);
}
