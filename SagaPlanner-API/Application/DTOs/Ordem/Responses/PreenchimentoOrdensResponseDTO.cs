namespace SagaPlanner_API.Application.DTOs.Ordem.Responses
{
    public class PreenchimentoOrdensResponseDTO
    {
        /// <summary>Ordens a acrescentar à seleção, na ordem em que entraram.</summary>
        public List<OrdemResponseDTO> OrdensAdicionadas { get; set; } = new();

        /// <summary>
        /// Primeiro limite que impediu uma ordem de entrar ("peso", "volumes", "pedidos", "valor"),
        /// ou null se todas as ordens do filtro couberam.
        /// </summary>
        public string? LimiteAtingido { get; set; }
    }
}
