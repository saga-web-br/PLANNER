using System.ComponentModel.DataAnnotations.Schema;

namespace SagaPlanner_API.Application.DTOs.Local
{
    public class LocaisAgendamentoResponseDTO
    {
        public string NomeTipoOperacao { get; set; }
        public string NomeSituacaoAgendamento { get; set; }
        public string NomeTipoLocal { get; set; }
        public int QuantidadeAgendamento { get; set; }
        public int QuantidadeVeiculo { get; set; }
        public int QuantidadeMaxVeiculo { get; set; }
        public DateTime MinDataAgendamento { get; set; }
        public DateTime MinDataChegada { get; set; }
    }
}
