namespace SagaPlanner_API.Application.DTOs.Veiculo.Responses
{
    public class VeiculoResponseDTO
    {
        public int IdcVeiculo { get; set; }
        public required string PlacaVeiculo { get; set; }
        public string? Cor { get; set; }
        public string? AnoFabricacao { get; set; }
        public string? AnoModelo { get; set; }
        public decimal PesoTara { get; set; }
        public string? SiglaUF { get; set; }

        public string? NomeTipoVeiculo { get; set; }
        public string? NomeModeloVeiculo { get; set; }
    }
}
