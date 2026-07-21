namespace SagaPlanner_API.Application.DTOs.Fluxo_Operacao
{
    public class ServicoFluxoOperacaoDto
    {
        public int IdcFluxoOperacaoServico { get; set; }
        public long IdcTipoLocal { get; set; }

        public string NomeTipoLocal { get; set; } = string.Empty;
        public int NumeroSequenciaOperacao { get; set; }
        public int? IdcChecklist { get; set; }
    }
    public class FluxoOperacaoDto
    {
        public int IdcFluxoOperacao { get; set; }
        public string NomeFluxoOperacao { get; set; } = string.Empty;
        public int IdcEmpresa { get; set; }
        public ICollection<ServicoFluxoOperacaoDto> Servicos { get; set; } = new List<ServicoFluxoOperacaoDto>();
    }



}
