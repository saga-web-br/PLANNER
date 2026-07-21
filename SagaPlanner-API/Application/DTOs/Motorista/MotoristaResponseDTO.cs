using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

namespace SagaPlanner_API.Application.DTOs.Motorista
{
    public class MotoristaResponseDTO
    {
        public int IdcMotorista { get; set; }
        public string NomeMotorista { get; set; }
        public string? CPF { get; set; }
        public DateTime DataCriacao { get; set; }
        public string? NumeroCelular1 { get; set; }
        public string? NumeroCelular2 { get; set; }
        public string? Email { get; set; }
        public string? CarteiraHabilitacao { get; set; }
        public string? Observacao { get; set; }
        public string? DescricaoCarteiraHabilitacao { get; set; }
        public DateTime? DataValidade { get; set; }
        public bool IsAtividade { get; set; }
        public int CodigoAtivo { get; set; }
        public int? IdcVeiculo { get; set; }
        public int? IdcTransportadora { get; set; }
        public string NomeTransportadora { get; set; }
    }
}
