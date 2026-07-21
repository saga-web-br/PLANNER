using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SagaPlanner_API.Application.DTOs.Agendamento.Requests
{
    public class AgendamentoUpdateDTO
    {
        [Required(ErrorMessage = "Id do Agendamento é obrigatório.")]
        public long IdcAgendamento { get; set; }

        [Required(ErrorMessage = "IdcSite é obrigatório.")]
        public int IdcSite { get; set; }

        [StringLength(60, ErrorMessage = "Código: Máximo 60 caracteres")]
        public string? CodigoAgendamento { get; set; }

        public DateTime Data { get; set; }

        public DateTime? DataChegada { get; set; }


        public int? IdcTransportadora { get; set; }

        public DateTime? DataInicioAtendimento { get; set; }

        public DateTime? DataSaida { get; set; }

        //[Range(1, 5, ErrorMessage = "Situação do Agendamento deve estar entre 1 e 5")]
        public int? SituacaoAgendamento { get; set; }

        [StringLength(500, ErrorMessage = "Observação: Máximo 500 caracteres")]
        public string? Observacao { get; set; }

        public int? IdcVeiculo { get; set; }

        public int? IdcMotorista { get; set; }

        public int? IdcTipoPedido { get; set; }

        public int? IdcLocal { get; set; }

        public int? IdcRota { get; set; }
        
        public int? IdcFluxoOperacao { get; set; }

        public int? IdcLocalPrevisto { get; set; }

        [NotMapped]
        public List<long>? IdcOrdens { get; set; }
    }
}
