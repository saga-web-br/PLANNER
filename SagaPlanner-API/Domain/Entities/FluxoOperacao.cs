using Microsoft.AspNetCore.Routing.Constraints;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace SagaPlanner_API.Domain.Entities
{
    public class FluxoOperacao
    {
        [Column("IDCFLXOPE")]
        public int IdcFluxoOperacao { get; set; }

        [Column("NOMFLXOPE")]
        public required string NomeFluxoOperacao { get; set; }

        [Column("IDCEMP")]
        public int IdcEmpresa { get; set; }
        public virtual ICollection<ServicosFluxoOperacao> Servicos { get; set; } = new List<ServicosFluxoOperacao>();
    }

    [Table("SAG_RELFLXOPETIPLOC")]
    public class ServicosFluxoOperacao
    {
        [Column("IDCFLXOPESVC")]
        public int IdcFluxoOperacaoServico { get; set; }

        [Column("IDCFLXOPE")]
        public int IdcFluxoOperacao { get; set; }

        [Column("IDCTIPLOC")]
        public long IdcTipoLocal { get; set; }

        [Column("NROSEQOPE")]
        public int NumeroSequenciaOperacao { get; set; }

        [Column("IDCCHKLST")]
        public int? IdcChecklist { get; set; }

        [JsonIgnore]
        public virtual FluxoOperacao FluxoOperacao { get; set; } = null!;
        public virtual TipoLocal TipoLocal { get; set; } = null!;
    }
}
