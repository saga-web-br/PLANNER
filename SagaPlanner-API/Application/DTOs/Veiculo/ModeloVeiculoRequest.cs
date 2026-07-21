namespace SagaPlanner_API.Application.DTOs.Veiculo
{
    public class ModeloVeiculoRequest
    {
        public string NomeModeloVeiculo { get; set; }
        public decimal PesoMax { get; set; }
        public int IdcEmpresa { get; set; }
        public int IdcTipoVeiculo { get; set; }
        public decimal ValorMax { get; set; }
        public int VolumeMax { get; set; }
        public int OrdemMax { get; set; }
    }
}
