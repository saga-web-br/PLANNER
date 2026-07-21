using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SagaPlanner_API.Application.DTOs.Ordem.Requests
{
    public class OrdemRequestCodigoDTO
    {
        // idc site
        [Required(ErrorMessage = "IdcSite é obrigatório.")]
        public required string CodigoSite { get; set; }

        // codigo lote
        public string? CodigoLote { get; set; }

        //[Required(ErrorMessage = "Data do Agendamento é obrigatória.")]
        public DateTime? Data { get; set; }

        [Required(ErrorMessage = "Número da Ordem é obrigatório.")]
        [StringLength(60, ErrorMessage = "Observação: Máximo 60 caracteres")]
        public required string Numero { get; set; }

        public string? CodigoProprietario { get; set; }

        public required string CodigoTransportadora { get; set; }

        public string? Observação { get; set; }

        public decimal? Peso { get; set; }

        public int? NumeroVolume { get; set; }

        public decimal? Valor { get; set; }

        public int? TipoOperacao { get; set; }

        public string? CodigoLocalPrevisto { get; set; }

        public string? NumeroAgrupamento { get; set; }

        public string? ListaCEP { get; set; }

        public int? IdcRota { get; set; }
    }
}
