using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

namespace SagaPlanner_API.Domain.Entities
{
    [Table("SAG_CADMOT")]
    public class Motorista
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        [Column("IDCMOT")]
        public int IdcMotorista { get; set; }

        [Column("NOMMOT")]
        public string NomeMotorista { get; set; }

        [Column("DOCCPF")]
        public string? CPF { get; set; }

        [Column("DATCRI")]
        public DateTime DataCriacao { get; set; }

        [Column("NUMCEL1")]
        public string? NumeroCelular1 { get; set; }

        [Column("NUMCEL2")]
        public string? NumeroCelular2 { get; set; }

        [Column("STRMAIL")]
        public string? Email { get; set; }

        [Column("NROCRTHAB")]
        public string? CarteiraHabilitacao { get; set; }

        [Column("OBSEXP")]
        public string? Observacao { get; set; }

        [Column("DSCCATHAB")]
        public string? DescricaoCarteiraHabilitacao { get; set; }

        [Column("DATVLDHAB")]
        public DateTime? DataValidade { get; set; }

        [Column("BOLATV", TypeName = "NUMBER(1)")]
        public bool IsAtividade { get; set; }

        [Column("CODDST")]
        public int CodigoAtivo { get; set; }

        [Column("IDCVEC")]
        public int? IdcVeiculo { get; set; }

        [Column("IDCPSSTRP")]
        public int IdcTransportadora { get; set; }

    }

}
