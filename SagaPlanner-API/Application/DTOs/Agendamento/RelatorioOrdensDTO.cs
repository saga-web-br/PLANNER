namespace SagaPlanner_API.Models.DTOs.Relatorios
{
    public class RelatorioOrdensDTO
    {
        public DateTime? Data { get; set; }
        public string? TipoOperacao { get; set; }
        public string? Rota { get; set; }
        public string? NumeroOrdem { get; set; }
        public int? LoteWms { get; set; }
        public string? Proprietario { get; set; }
        public string? Transportadora { get; set; }
        public string? Observacao { get; set; }
        public string? NumAgrupamento { get; set; }
        public decimal? QtdOrdCarga { get; set; }
        public decimal? PesoCarga { get; set; }
        public decimal? NroVolCarga { get; set; }
        public decimal? ValorCarga { get; set; }
        public string? LocalPrevisto { get; set; }
        public string? SituacaoCarga { get; set; }
        public string? Ceps { get; set; }
    }
}
