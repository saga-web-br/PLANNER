namespace SagaPlanner_API.Application.DTOs.Agendamento
{
    public class HistoricoAgendamentoDTO
    {
        public DateTime Data { get; set; }
        public string? CodigoAgendamento { get; set; }
        public string? Horario { get; set; }
        public string? Tipo { get; set; }
        public string? Transportadora { get; set; }
        public string? Veiculo { get; set; }
        public string? Motorista { get; set; }
        public string? TempoEspera { get; set; }
        public string? TempoOperacao { get; set; }
        public string? TempoTotal { get; set; }
        public string Movimentacoes { get; set; }
    }
}
