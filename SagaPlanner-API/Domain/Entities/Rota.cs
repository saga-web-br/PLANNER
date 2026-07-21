using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace SagaPlanner_API.Domain.Entities
{
    public class Rota
    {
        [Column("IDCRTA")]
        public int IdcRota { get; set; }

        [Column("IDCPSSTRP")]
        public int IdcTransportadora { get; set; }

        [Column("CODRTA")]
        public string CodigoRota { get; set; }

        [Column("NOMRTA")]
        public string NomeRota { get; set; }

        [NotMapped]
        public string CodigoProprietario { get; set; }
        [NotMapped]
        public string NomeTransportadora { get; set; }

        public virtual ICollection<AssociarRota> FaixasCep { get; set; } = new List<AssociarRota>();
    }


    public class AssociarRota
    {
        [Column("IDCFXACEP")]
        [JsonIgnore]
        public int? IdcRotaCep { get; set; }

        [Column("IDCRTA")]
        public int IdcRota { get; set; }

        [Column("CODCEPINI")]
        public string CodigoCepInicial { get; set; }

        [Column("CODCEPFIM")]
        public string CodigoCepFinal { get; set; }
        [JsonIgnore]
        public virtual Rota? Rota { get; set; }
    }

}
