using System.ComponentModel.DataAnnotations.Schema;
using Twilio.TwiML.Voice;

namespace SagaPlanner_API.Domain.Entities
{
    public class Local
    {
        [Column("IDCLOC")]
        public long IdcLocal { get; set; }
        [Column("IDCTIPLOC")]
        public long IdcTipoLocal { get; set; }
        [Column("IDCSTE")]
        public long IdcSite { get; set; }
        [Column("CODLOC")]
        public string CodigoLocal { get; set; }
        [Column("NOMLOC")]
        public string NomeLocal { get; set; }
        [Column("CRDLAT")]
        public string? Latitude { get; set; }
        [Column("CRDLON")]
        public string? Longitude { get; set; }
        [Column("QTDMAXVEC")]
        public int QuantidadeMaxVeiculo { get; set; }
        [Column("NROSEQENT")]
        public int NroSequenciaEntrada { get; set; }

        // entidade relacionada
        public TipoLocal? TipoLocal { get; set; }
    }

    public class TipoLocal
    {
        [Column("IDCTIPLOC")]
        public long IdcTipoLocal { get; set; }
        [Column("NOMTIPLOC")]
        public required string NomeTipoLocal { get; set; }
        [Column("IDCTIPOPE")]
        public int IdcTipoOperacao { get; set; }
        [Column("BOLLOCOBG")]
        public bool LocalObrigatorio { get; set; }
    }

    public class TipoLocalDisponiveis
    {
        public int IdcTipoLocal { get; set; }
        public required string NomeTipoLocal { get; set; }

        public int QuantidadeMaximaVeiculos { get; set; }

        public string? QuantidadeOperacoes { get; set; }
        public int QuantidadeTotalVeiculos { get; set; }
    }

}