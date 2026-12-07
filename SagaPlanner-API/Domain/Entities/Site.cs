using Microsoft.EntityFrameworkCore.Metadata.Internal;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace SagaPlanner_API.Domain.Entities
{
    public class Site
    {
        [Column("IDCSTE")]
        public int IdcSite { get; set; }
        [Column("IDCEMP")]
        public int IdcEmpresa { get; set; }
        [Column("CODSTE")]
        public string CodigoSite { get; set; }
        [Column("NOMSTE")]
        public string NomeSite { get; set; }
        [Column("DESSTE")]
        public string? DescricaoSite { get; set; }
        [Column("CODDST")]
        public int CodigoDst { get; set; }
        [Column("CRDLAT")]
        public string? Latitude { get; set; }
        [Column("CRDLON")]
        public string? Longitude { get; set; }
        [Column("IDCCID")]
        public int? IdcCid { get; set; }
        [Column("BAIRRO")]
        public string? Bairro { get; set; }
        [Column("ENDERECO")]
        public string? Endereco { get; set; }
        [Column("NROEND")]
        public string? NumeroEndereco { get; set; }
        [Column("NROCOMPL")]
        public string? Complemento { get; set; }
        [Column("NOMIMGTOTEM")]
        public string? UrlImagemTotem { get; set; }
        [Column("NOMIMGTOTEMIDT")]
        public string? UrlImagemTotem2 { get; set; }
        [Column("HRAINIOPE")]
        public string? HoraInicioOperacao { get; set; }
        [Column("HRAFIMOPE")]
        public string? HoraFimOperacao { get; set; }
        [Column("HRAINIALM")]
        public string? HoraInicioAlmoco { get; set; }
        [Column("HRAFIMALM")]
        public string? HoraFimAlmoco { get; set; }
        [Column("TMPMAXESPERA")]
        public int? TempoMaxEspera { get; set; }
        [Column("TMPTOLAGD_ANTES")]
        public int? TempoToleranciaAgendamento_Antes { get; set; }
        [Column("TMPTOLAGD_DEPOIS")]
        public int? TempoToleranciaAgendamento_Depois { get; set; }

        [Column("CAPCRG")]
        public int? CapacidadeCarga { get; set; }
        [Column("CAPDES")]
        public int? CapacidadeDescarga { get; set; }
        [Column("CAPAGD")]
        public int? CapacidadeAgendamento { get; set; }

        // conector com o WMS: fora do JSON, a credencial não pode ir para a tela
        [JsonIgnore]
        [Column("URLSISTEMA_WMS")]
        public string? UrlWms { get; set; }
        [JsonIgnore]
        [Column("USUARIO_WMS")]
        public string? UsuarioWms { get; set; }
        [JsonIgnore]
        [Column("SENHA_WMS")]
        public string? SenhaWms { get; set; }

        // relação com usuários
        public ICollection<RelacaoUsuarioSite> RelacoesUsuario { get; set; }
    }
}
