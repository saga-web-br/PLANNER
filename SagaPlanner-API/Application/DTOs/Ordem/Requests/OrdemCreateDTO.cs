using System.ComponentModel.DataAnnotations;

namespace SagaPlanner_API.Application.DTOs.Ordem.Requests
{
    public class OrdemCreateDTO
    {
        [Required(ErrorMessage = "IdcSite é obrigatório.")]
        public int IdcSite { get; set; }

        public long? IdcLoteWMS { get; set; }

        public DateTime? Data { get; set; }

        [Required(ErrorMessage = "Número da Ordem é obrigatório.")]
        [StringLength(60, ErrorMessage = "Observação: Máximo 60 caracteres")]
        public required string Numero { get; set; }

        public long? IdcProprietario { get; set; }

        [Required(ErrorMessage = "Idc de Transportadora é obrigatório.")]
        public int IdcTransportadora { get; set; }

        [StringLength(500, ErrorMessage = "Observação: Máximo 500 caracteres")]
        public string? Observação { get; set; }

        [Required(ErrorMessage = "Peso da Carga obrigatório")]
        public decimal Peso { get; set; }

        [Required(ErrorMessage = "Número Volume da Carga obrigatório.")]
        public int NumeroVolume { get; set; }

        [Required(ErrorMessage = "Valor obrigatório.")]
        public decimal Valor { get; set; }

        [Required(ErrorMessage = "Tipo Operação obrigatório (1 - Carga ou 2 - Descarga)")]
        public int TipoOperacao { get; set; }

        public long? IdcLocalPrevisto { get; set; }

        public string? NumeroAgrupamento { get; set; }

        public int? IdcAgendamento { get; set; }

        public int? IdcFluxoOperacao { get; set; }

        public string? ListaCEP { get; set; }

        public long? IdcRota { get; set; }

        public long QuantidadeSKU { get; set; }
    
        public int? IDCUsuarioCriacao { get; set; }
    }
}
