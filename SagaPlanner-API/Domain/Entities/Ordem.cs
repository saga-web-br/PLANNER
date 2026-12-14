using System.ComponentModel.DataAnnotations.Schema;

namespace SagaPlanner_API.Domain.Entities
{
    [Table("SAG_MOVORDCRG")]
    public class Ordem
    {
        [Column("IDCORDCRG")]
        public long IdcOrdem { get; set; }

        [Column("IDCSTE")]
        public long IdcSite { get; set; }

        [Column("IDCLOTWMS")]
        public long IdcLoteWMS { get; set; }

        [Column("NROORD")]
        public required string Numero { get; set; }

        [Column("DATORD")]
        public DateTime Data { get; set; }

        [Column("IDCPSSPRP")]
        public long? IdcProprietario { get; set; }

        [Column("IDCPSSTRP")]
        public int? IdcTransportadora { get; set; }

        [Column("PESO_CARGA")]
        public decimal Peso { get; set; }

        [Column("NROVOL_CARGA")]
        public int NumeroVolume { get; set; }

        [Column("VALOR_CARGA")]
        public decimal Valor { get; set; }

        [Column("OBS")]
        public string? OBS { get; set; }

        [Column("IDCTIPOPE")]
        public int TipoOperacao { get; set; }

        [Column("IDCAGDCRG")]
        public long? IdcAgendamento { get; set; }

        [Column("IDCLOCPRV")]
        public long? IdcLocalPrevisto { get; set; }

        [Column("NUMAGP")]
        public string? NumeroAgrupamento { get; set; }

        [Column("LSTCEP")]
        public string? ListaCEP { get; set; }

        [Column("IDCRTA")]
        public int? IdcRota { get; set; }

        [Column("IDCFLXOPE")]
        public int? IdcFluxoOperacao { get; set; }

        [Column("QTDSKU_CARGA")]
        public long QuantidadeSKU { get; set; }

        [Column("STATUS")]
        public int? Status { get; set; }

        [Column("IDCUSRCRI")]
        public int? IDCUsuarioCriacao { get; set; }

        [Column("IDCCID")]
        public int? IdcCidade { get; set; }

        [Column("ENDERECO")]
        public string? Endereco { get; set; }

        [Column("NROCOMP")]
        public string? NumeroComplemento { get; set; }

        [Column("BAIRRO")]
        public string? Bairro { get; set; }

        [Column("CEP")]
        public string? CEP { get; set; }

        [Column("CRDLAT")]
        public string? Latitude { get; set; }

        [Column("CRDLON")]
        public string? Longitude { get; set; }

        // Relacionados

        public Agendamento? Agendamento { get; set; }
        public Transportadora? Transportadora { get; set; }
        public Local? Local { get; set; }
        public Rota? Rota { get; set; }
    }
}
