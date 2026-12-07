namespace SagaPlanner_API.Application.DTOs.Wms
{
    /// <summary>Corpo da rota api/integracao/ConfirmaAgendamentoYms do SAGA WMS.</summary>
    /// <param name="IdAgendamento">Vira o código do agendamento na portaria do WMS.</param>
    /// <param name="CodigoTransportadora">O WMS procura a transportadora por este código; sem correspondência, o agendamento da portaria fica sem ela.</param>
    /// <param name="PlacaVeiculo">Idem para o veículo.</param>
    public record ConfirmaAgendamentoYmsDTO(string CodigoSite, DateTime DataAgendamento, long IdAgendamento,
        string? CodigoTransportadora, string? PlacaVeiculo, List<PedidoAgendamentoYmsDTO> Pedidos);

    /// <param name="TipoOperacao">
    /// Vai como está gravado na ordem, sem conversão.
    /// PENDENTE DE DEFINIÇÃO: os códigos têm sentido oposto nos dois sistemas.
    /// Planner: 1 = Carga, 2 = Descarga. WMS: 1 = Entrada, 2 = Saída.
    /// Enquanto nenhum lado converte, o WMS encontra a ordem, mas uma Saída dele aparece no Planner como Descarga.
    /// Se for decidido converter, os dois sentidos mudam juntos: o envio do WMS para o porCodigo e este.
    /// </param>
    public record PedidoAgendamentoYmsDTO(string NumeroPedido, string? CodigoProprietario, int TipoOperacao);
}
