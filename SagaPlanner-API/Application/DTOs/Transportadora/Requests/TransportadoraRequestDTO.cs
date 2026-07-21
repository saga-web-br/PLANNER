namespace SagaPlanner_API.Application.DTOs.Transportadora.Requests
{
    public class TransportadoraRequestDTO
    {

        public string CodigoProprietario { get; set; }
        public string NomeTransportadora { get; set; }
        public string? NumeroCelular1 { get; set; }
        public string? NumeroCelular2 { get; set; }
        public string? Email { get; set; }
        public string? CodigoIdtProprietario { get; set; }
        public string? Observacao { get; set; }
        public string? MensagemWeb { get; set; }
    }
}
