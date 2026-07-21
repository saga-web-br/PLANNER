using System.ComponentModel.DataAnnotations.Schema;

namespace SagaPlanner_API.Domain.Entities
{
    public class Transportadora
    {
        [Column("IDCPSS")]
        public int IdcTransportadora { get; set; }
        [Column("IDCEMP")]
        public int IdcEmpresa { get; set; }
        [Column("CODPSS")]
        public required string CodigoProprietario { get; set; }
        [Column("NOMPSS")]
        public required string NomeTransportadora { get; set; }
        [Column("DATCRI")]
        public DateTime DataCriacao { get; set; }
        [Column("NUMCEL1")]
        public string? NumeroCelular1 { get; set; }
        [Column("NUMCEL2")]
        public string? NumeroCelular2 { get; set; }
        [Column("STRMAIL")]
        public string? Email { get; set; }
        [Column("CODIDTPSSFRM")]
        public string? CodigoIdtProprietario { get; set; }
        //[Column("CODSNH")]
        //public string CodigoSenha { get; set; }
        [Column("CODDST")]
        public int CodigoDst { get; set; }
        [Column("OBSEXP")]
        public string? Observacao { get; set; }
        [Column("IDCTIPCNTMSG")]
        public int? IdcTipoMensagem { get; set; }
        [Column("STRCNTMSGWEB")]
        public string? MensagemWeb { get; set; }

    }
}
