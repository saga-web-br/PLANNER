namespace SagaPlanner_API.Application.DTOs.Agendamento.Responses
{
    public class AgendamentoPortaria
    {
            public long? IdcAgendamento { get; set; }
            public string? CodigoAgendamento { get; set; }
            public DateTime Data { get; set; }
            public DateTime? DataChegada { get; set; }
            public string? NomeMotorista { get; set; }
            public string? CarteiraHabilitacao { get; set; }
            public string? PlacaVeiculo { get; set; }
            public string? NomeModeloVeiculo { get; set; }
            public int? TipoPedido { get; set; }
            public int? Situacao { get; set; }
            public string? NomeTransportadora { get; set; }
             public int? IdcTransportadora { get; set; }
            public string? NomeLocal { get; set; }
    }
}
