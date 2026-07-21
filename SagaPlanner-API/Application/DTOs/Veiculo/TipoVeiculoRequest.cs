using System.ComponentModel.DataAnnotations.Schema;

namespace SagaPlanner_API.Application.DTOs.Veiculo
{
    public class TipoVeiculoRequest
    {
        public string NomeTipoVeiculo { get; set; }
        public long IdcEmpresa { get; set; }
    }
}
