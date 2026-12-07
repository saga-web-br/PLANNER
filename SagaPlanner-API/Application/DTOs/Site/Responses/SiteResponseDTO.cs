using System.ComponentModel.DataAnnotations.Schema;

namespace SagaPlanner_API.Application.DTOs.Site.Responses
{
    public class SiteResponseDTO
    {
        public int IdcSite { get; set; }
        public string CodigoSite { get; set; }

        public int IdcEmpresa { get; set; }
        public string NomeSite { get; set; }
        public string Endereco { get; set; }
        public string Latitude { get; set; }
        public string Longitude { get; set; }
        public string DescricaoSite { get; set; }
        public int QuantidadeCarga { get; set; }
        public int QuantidadeDescarga { get; set; }
        public string Bairro { get; set; }
        public string Complemento { get; set; }
        public string Numero { get; set; }
        public double? TempoEsperaMed { get; set; }
        public double? TempoTotalMed { get; set; }
        public string? UrlImagemTotem { get; set; }
        public string? UrlImagemTotem2 { get; set; }
        public string? HoraInicioOperacao { get; set; }
        public string? HoraFimOperacao { get; set; }
        public string? HoraInicioAlmoco { get; set; }
        public string? HoraFimAlmoco { get; set; }
        public int? TempoMaxEspera { get; set; }
        public int? TempoToleranciaAgendamento_Antes { get; set; }
        public int? TempoToleranciaAgendamento_Depois { get; set; }
        public int CapacidadeMaxVeiculoDescarga { get; set; }
        public int QuantidadeAtualVeiculoDescarga { get; set; }
        public int CapacidadeMaxVeiculoCarga { get; set; }
        public int QuantidadeAtualVeiculoCarga { get; set; }
        public int? CapacidadeCarga { get; set; }
        public int? CapacidadeDescarga { get; set; }
        public int? CapacidadeAgendamento { get; set; }
        /// <summary>Os agendamentos deste site são avisados ao WMS.</summary>
        public bool TemConectorWms { get; set; }
    }

    public class DadosCargaSite
    {
        public int? QuantidadeOrdemPreCarga { get; set; }
        public int? QuantidadeAgendadoCarga { get; set; }
        public int? CapacidadeAgendamentoCarga { get; set; }
    }

    public class DadosDescargaSite
    {
        public int? QuantidadeOrdemPreDescarga { get; set; }
        public int? QuantidadeAgendadoDescarga { get; set; }
        public int? CapacidadeAgendamentoDescarga { get; set; }
    }
}
