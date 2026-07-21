using System.ComponentModel.DataAnnotations;

namespace SagaPlanner_API.Application.DTOs.Site.Requests
{
    public class SiteRequestDTO
    {
        public string? CodigoSite { get; set; }
        public string? NomeSite { get; set; }
        public string? DescricaoSite { get; set; }
        public string? Endereco { get; set; }
        public string? Numero { get; set; }
        public string? Bairro { get; set; }
        public string? Complemento { get; set; }
        public string? Latitude { get; set; }
        public string? Longitude { get; set; }
        public string? UrlImagemTotem { get; set; }
        public string? UrlImagemTotem2 { get; set; }
        public string? HoraInicioOperacao { get; set; }
        public string? HoraFimOperacao { get; set; }
        public string? HoraInicioAlmoco { get; set; }
        public string? HoraFimAlmoco { get; set; }
        public int? TempoMaxEspera { get; set; }
        public int? TempoToleranciaAgendamento_Antes { get; set; }
        public int? TempoToleranciaAgendamento_Depois { get; set; }
        public int? CapacidadeCarga { get; set; }
        public int? CapacidadeDescarga { get; set; }
        public int? CapacidadeAgendamento { get; set; }
        public IFormFile? ImagemTotem { get; set; }
        public IFormFile? ImagemTotem2 { get; set; }
        public string IdcEmpresa { get; set; }
    }
}
