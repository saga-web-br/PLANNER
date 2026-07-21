using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SagaPlanner_API.Domain.Entities
{
    [Table("SAG_MOVLOCATV")]
    public class MovimentacaoLocal
    {
        [Key]
        [Column("IDCLOCATV")]
        public long IdcLocAtv { get; set; }

        [Column("IDCMOVAGD")]
        public long IdcMovAgd { get; set; }

        [Column("IDCLOC")]
        public long IdcLocal { get; set; }

        [Column("DATHORINI")]
        public DateTime? DataHoraInicio { get; set; }

        [Column("DATHORFIM")]
        public DateTime? DataHoraFim { get; set; }

        [Column("OBSATV")]
        public string? ObsAtv { get; set; }

        [Column("VALOR")]
        public int? Valor { get; set; }

        [Column("IDCUSR")]
        public long? IdcUsr { get; set; }

        [Column("IDCSITLOCATV")]
        public int IdcSituacaoAtividade { get; set; }

        [Column("IDCMOVCHKLST")]
        public int? IdcMovChecklist { get; set; }

        public Agendamento Agendamento { get; set; } = null!;
        public Local? Local { get; set; }
    }
}
