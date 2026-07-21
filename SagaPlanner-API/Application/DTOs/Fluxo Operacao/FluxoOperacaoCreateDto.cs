namespace SagaPlanner_API.Application.DTOs.Fluxo_Operacao
{
    public class FluxoOperacaoCreateDto
    {
        public string NomeFluxoOperacao { get; set; } = string.Empty;
        public int IdcEmpresa { get; set; }
        public List<ServicoFluxoOperacaoCreateDto> Servicos { get; set; } = new();
    }

    public class ServicoFluxoOperacaoCreateDto
    {
        public int IdcTipoLocal { get; set; }
        public int NumeroSequenciaOperacao { get; set; }
        public int? IdcChecklist { get; set; }
    }

}
