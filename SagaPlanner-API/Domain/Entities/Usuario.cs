using System.ComponentModel.DataAnnotations.Schema;

namespace SagaPlanner_API.Domain.Entities
{
    public class Usuario
    {
        [Column("IDCUSR")]
        public int IdcUsuario { get; set; }
        [Column("IDCEMP")]
        public int IdcEmpresa { get; set; }
        [Column("CODUSR")]
        public string CodigoUsuario { get; set; }
        [Column("IDCTIPUSR")]
        public int IdcTipoUsuario { get; set; }
        [Column("IDCSITUSR")]
        public int IdcSituacaoUsuario { get; set; }
        [Column("NOMUSR")]
        public string NomeUsuario { get; set; }
        [Column("CODSNH")]
        public string Senha { get; set; }
        [Column("DATCRI")]
        public DateTime DataCriacao { get; set; }
        [Column("CODDST")]
        public int CodigoDst { get; set; }
        [Column("IDCPSSEMP")]
        public int? IdcTransportadora { get; set; }
        [Column("EMAIL_NOT")]
        public string? EmailNotificacao { get; set; }

        //relação com sites
        public ICollection<RelacaoUsuarioSite>? RelacoesSite { get; set; }
    }

    public class TipoUsuario
    {
        [Column("IDCTIPUSR")]
        public int IdcTipoUsuario { get; set; }
        [Column("CODTIPUSR")]
        public string CodigoTipoUsuario { get; set; }
        [Column("NOMTIPUSR")]
        public string NomeTipoUsuario { get; set; }
    }

    public class SituacaoUsuario
    {
        [Column("IDCSITUSR")]
        public int IdcSituacaoUsuario { get; set; }
        [Column("NOMSITUSR")]
        public string NomeSituacaoUsuario { get; set; }
    }

}
