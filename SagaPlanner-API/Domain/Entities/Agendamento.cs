using System.ComponentModel.DataAnnotations.Schema;
using System.Collections.Generic;

namespace SagaPlanner_API.Domain.Entities
{
    [Table("AGD_MOVAGDCRG")]
    public class Agendamento
    {
        [Column("IDCAGDCRG")]
        public long IdcAgendamento { get; set; }

        [Column("IDCSTE")]
        public long IdcSite { get; set; }

        [Column("CODAGD")]
        public string? CodigoAgendamento { get; set; }

        [Column("DATAGD")]
        public DateTime Data { get; set; }

        [Column("NROSLTTMP")]
        public decimal nrosltmp { get; set; }

        [Column("IDCPSSTRP")]
        public int IdcTransportadora { get; set; }

        [Column("OBS")]
        public string? Observacao { get; set; }

        [Column("IDCVEC")]
        public int? IdcVeiculo { get; set; }
        public Veiculo? Veiculo { get; set; }

        [Column("IDCMOT")]
        public int? IdcMotorista { get; set; }
        public Motorista? Motorista { get; set; }

        [Column("DATCHEGADA")]
        public DateTime? DataChegada { get; set; }

        [Column("DATINIATD")]
        public DateTime? DataInicioAtendimento { get; set; }

        [Column("DATSAIDA")]
        public DateTime? DataSaida { get; set; }

        [Column("IDCSITAGD")]
        public int SituacaoAgendamento { get; set; }

        [Column("IDCTIPOPE")]
        public int IdcTipoPedido { get; set; }

        [Column("IDCUSRCRI")]
        public int? IDCUsuarioCriacao { get; set; }

        [Column("IDCRTA")]
        public int? IdcRota { get; set; }
        public Rota? Rota { get; set; }

        [Column("IDCFLXOPE")]
        public int? IdcFluxoOperacao { get; set; }
        public FluxoOperacao? FluxoOperacao { get; set; }

        /// <summary>Ver SituacaoAvisoWms. Nulo: site sem conector com o WMS.</summary>
        [Column("IDCSITWMS")]
        public int? SituacaoWms { get; set; }

        [Column("IDCLOC")]
        public long? IdcLocal { get; set; }
        public Local? Local { get; set; }

        public ICollection<Ordem>? Ordens { get; set; }
        public ICollection<MovimentacaoLocal>? Movimentacoes { get; set; }
    }
}
