using System.ComponentModel.DataAnnotations.Schema;

namespace SagaPlanner_API.Application.DTOs.Veiculo
{
    public class CadastrarVeiculoRequest
    {
        public int IdEmpresa { get; set; }
        public VeiculoRequest Veiculo { get; set; }
    }
    public class VeiculoRequest
    {
        public int IdcTipoVeiculo { get; set; }
        public int IdcModeloVeiculo { get; set; }
        public int IdcSituacaoVeiculo { get; set; }
        public long IdcTransportadora { get; set; }
        public string PlacaVeiculo { get; set; }
        public string? CodigoBrr { get; set; }
        public string AnoFabricacao { get; set; }
        public string AnoModelo { get; set; }
        public decimal PesoTara { get; set; }
        public string SiglaUF { get; set; }
        public string Cor { get; set; }
    }
}
