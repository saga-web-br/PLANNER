using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SagaPlanner_API.Domain.Entities
{
    public class Veiculo
    {
        [Column("IDCVEC")]
        public int IdcVeiculo { get; set; }

        [Column("IDCTIPVEC")]
        public int IdcTipoVeiculo { get; set; }

        [Column("IDCMDLVEC")]
        public int IdcModeloVeiculo { get; set; }

        [Column("IDCSITVEC")]
        public int IdcSituacaoVeiculo { get; set; }

        [Column("IDCPSSTRP")]
        public long IdcTransportadora { get; set; }

        [Column("CODPLAVEC")]
        public string PlacaVeiculo { get; set; }

        [Column("CODBRRVEC")]
        public string? CodigoBrr { get; set; }

        [Column("ANOFABVEC")]
        public string? AnoFabricacao { get; set; }

        [Column("ANOMDLVEC")]
        public string? AnoModelo { get; set; }

        [Column("PESTARVEC")]
        public decimal PesoTara { get; set; }

        [Column("CODDST")]
        public int CodigoDst { get; set; }

        [Column("SIGLAUF")]
        public string? SiglaUF { get; set; }

        [Column("STRCOR")]
        public string? Cor { get; set; }

        public TipoVeiculo? TipoVeiculo { get; set; }
        public ModeloVeiculo? ModeloVeiculo { get; set; }

        [NotMapped]
        public string? NomeTipoVeiculo { get; set; }
        [NotMapped]
        public string? NomeModeloVeiculo { get; set; }
    }

    public class TipoVeiculo
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        [Column("IDCTIPVEC")]
        public int IdcTipoVeiculo { get; set; }

        [Column("NOMTIPVEC")]
        public string NomeTipoVeiculo { get; set; }

        [Column("IDCEMP")]
        public long IdcEmpresa { get; set; }

    }

    public class ModeloVeiculo
    {
        [Column("IDCMDLVEC")]
        public int IdcModeloVeiculo { get; set; }

        [Column("NOMMDLVEC")]
        public string NomeModeloVeiculo { get; set; }

        [Column("IDCEMP")]
        public long IdcEmpresa { get; set; }

        [Column("PESMAXVEC")]
        public decimal PesoMax { get; set; }

        [Column("VALMAXVEC")]
        public decimal ValorMax { get; set; }

        [Column("VOLMAXVEC")]
        public decimal VolumeMax { get; set; }

        [Column("ORDMAXVEC")]
        public decimal OrdemMax { get; set; }

        [Column("IDCTIPVEC")]
        public int IdcTipoVeiculo { get; set; }
    }

    public class SituacaoVeiculo
    {
        [Column("IDCSITVEC")]
        public long IdcSituacaoVeiculo { get; set; }
        [Column("NOMSITVEC")]
        public string NomeSituacaoVeiculo { get; set; }
    }

    public class Uf
    {
        [Column("IDCUF")]
        public int IdcUf { get; set; }
        [Column("SGLUF")]
        public string SiglaUf { get; set; }

        [Column("NOMUF")]
        public int NomeUf { get; set; }
    }
}
