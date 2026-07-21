using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SagaPlanner_API.Application.DTOs.Agendamento.Requests
{
    public class AgendamentoCreateDTO
    {
        [Required(ErrorMessage = "IdcSite é obrigatório.")]
        public int IdcSite { get; set; }

        [Required(ErrorMessage = "Código de Agendamento é obrigatório.")]
        [StringLength(60, ErrorMessage = "Código: Máximo 60 caracteres")]
        public required string CodigoAgendamento { get; set; }

        [Required(ErrorMessage = "Data do Agendamento é obrigatória.")]
        public DateTime Data { get; set; }

        [Required(ErrorMessage = "Transportadora é obrigatória.")]
        public int IdcTransportadora { get; set; }

        public DateTime? DataChegada { get; set; }

        public DateTime? DataInicioAtendimento { get; set; }

        public DateTime? DataSaida { get; set; }

        // Situação do Agendamento = 1 - 5
        //[Range(1, 5, ErrorMessage = "Situação do Agendamento deve estar entre 1 e 5")]
        public int SituacaoAgendamento { get; set; }

        [StringLength(500, ErrorMessage = "Observação: Máximo 500 caracteres")]
        public string? Observacao { get; set; }

        public int? IdcVeiculo { get; set; }

        public int IdcMotorista { get; set; }

        [Required(ErrorMessage = "Tipo de Pedido é obrigatório.")]
        public int IdcTipoPedido { get; set; }

        public int? IdcLocal { get; set; }

        public int? IdcLocalPrevisto { get; set; }

        public int? IdcRota { get; set; }

        public int IDCUsuarioCriacao { get; set; }

        public int? IdcFluxoOperacao { get; set; }

        [NotMapped]
        public required List<long> IdcOrdens { get; set; }
    }

    public class AgendamentoPortariaRequest
    {
        public int? idcLocal { get; set; }
    }
}
