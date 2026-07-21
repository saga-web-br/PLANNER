using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

namespace SagaPlanner_API.Application.DTOs.Motorista
{
    public class MotoristaRequest
    {
        public string NomeMotorista { get; set; }
        public string CPF { get; set; }
        public string NumeroCelular1 { get; set; }
        public string NumeroCelular2 { get; set; }
        public string Email { get; set; }
        public string CarteiraHabilitacao { get; set; }
        public string DescricaoCarteiraHabilitacao { get; set; }
        public DateTime DataValidade { get; set; }
        public string Observacao { get; set; }

        // 👇 Esse campo não existe na entidade Motorista
        public string CodigoTransportadora { get; set; }
    }

}
