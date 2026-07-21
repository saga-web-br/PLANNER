using System.ComponentModel.DataAnnotations;

namespace SagaPlanner_API.Application.DTOs.Ordem.Requests
{
    public class OrdemUpdateDTO
    {
        [Required(ErrorMessage = "Id da Ordem é obrigatório.")]
        public long IdcOrdem { get; set; }

        [Required(ErrorMessage = "IdcSite é obrigatório.")]
        public int IdcSite { get; set; }

        public long? IdcLoteWMS { get; set; }

        [Required(ErrorMessage = "Número da Ordem é obrigatório.")]
        [StringLength(60, ErrorMessage = "Número: Máximo 60 caracteres")]
        public required string Numero { get; set; }

        public DateTime? Data { get; set; }

        public long? IdcProprietario { get; set; }

        public int? IdcTransportadora { get; set; }

        [StringLength(500, ErrorMessage = "Observação: Máximo 500 caracteres")]
        public string? Observacao { get; set; }

        public decimal? Peso { get; set; }

        public int? NumeroVolume { get; set; }

        public decimal? Valor { get; set; }

        [Range(1, 2, ErrorMessage = "TipoOperacao deve ser 1 (Carga) ou 2 (Descarga)")]
        public int? TipoOperacao { get; set; }

        public long? IdcLocalPrevisto { get; set; }

        public int? IdcFluxoOperacao { get; set; }

        public string? NumeroAgrupamento { get; set; }

        public long? IdcAgendamento { get; set; }

        public string? ListaCEP { get; set; }

        public long? IdcRota { get; set; }
    }
}
