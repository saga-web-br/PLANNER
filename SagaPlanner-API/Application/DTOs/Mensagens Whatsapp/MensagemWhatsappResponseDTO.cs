namespace SagaPlanner_API.Models.DTOs.Mensagens
{
    public class MensagemWhatsappResponseDTO
    {
        public required string Key { get; set; }

        public required string Titulo { get; set; }

        public required string Conteudo { get; set; }

        public required string Descricao { get; set; }
    }
}
