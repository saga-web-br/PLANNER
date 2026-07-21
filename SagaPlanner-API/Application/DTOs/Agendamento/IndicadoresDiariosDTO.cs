namespace SagaPlanner_API.Application.DTOs.Agendamento
{
    public class IndicadoresDiariosDTO
    {
        public DateTime DATAGD { get; set; }
        public string NOMTIPOPE { get; set; } = string.Empty;
        public int QTDAGD { get; set; }
        public int QTDAGD_PND { get; set; }
        public int QTDTRP { get; set; }
        public int QTDRTA { get; set; }
        public int QTDVEC { get; set; }
        public decimal? TEMPO_MED_ESP { get; set; }
        public decimal? TEMPO_MED_OPE { get; set; }
        public decimal? TEMPO_MED_TOT { get; set; }
    }
}
