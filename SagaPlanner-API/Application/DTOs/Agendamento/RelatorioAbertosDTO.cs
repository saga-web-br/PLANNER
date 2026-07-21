namespace SagaPlanner_API.Application.DTOs.Agendamento
{
    public class RelatorioAbertosDTO
    {
        public string CODAGD { get; set; } = string.Empty;
        public DateTime DATAGD { get; set; }
        public string HORARIO { get; set; } = string.Empty;
        public string NOMTIPOPE { get; set; } = string.Empty;
        public string NOMTRP { get; set; } = string.Empty;
        public string NOMRTA { get; set; } = string.Empty;
        public string NOMMOT { get; set; } = string.Empty;
        public string PLAVEC { get; set; } = string.Empty;
        public string NOMSITAGD { get; set; } = string.Empty;
        public string? OBS { get; set; }
        public DateTime? DATCHEGADA { get; set; }
        public DateTime? DATINIATD { get; set; }
        public long? IDCLOTWMS { get; set; }
        public string? NROORD { get; set; }
        public string? NUMAGP { get; set; }
        public decimal? QTDORD_CARGA { get; set; }
        public decimal? NROVOL_CARGA { get; set; }
        public decimal? PESO_CARGA { get; set; }
        public decimal? VALOR_CARGA { get; set; }
    }
}
