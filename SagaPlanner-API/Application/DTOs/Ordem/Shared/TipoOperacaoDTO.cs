namespace SagaPlanner_API.Application.DTOs.Ordem.Shared
{
    public class TipoOperacaoDTO
    {
        public int Id { get; set; }
        public required string Nome { get; set; }  // Ex: "Carga", "Descarga"
    }
}