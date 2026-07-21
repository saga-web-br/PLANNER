using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace SagaPlanner_API.Application.DTOs.Rota
{
    public class RotaRequest
    {
        public int? IdcRota { get; set; }
        public int IdcTransportadora { get; set; }
        public string CodigoRota { get; set; }
        public string NomeRota { get; set; }
        public virtual ICollection<AssociarRotaRequest> FaixasCep { get; set; } = new List<AssociarRotaRequest>();
    }

    public class AssociarRotaRequest
    {
        public int IdcRota { get; set; }
        public string CodigoCepInicial { get; set; }
        public string CodigoCepFinal { get; set; }
    }
}
