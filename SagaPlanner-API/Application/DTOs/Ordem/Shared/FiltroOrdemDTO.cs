namespace SagaPlanner_API.Application.DTOs.Ordem.Shared
{
    public record FiltroOrdemDTO
    {
        // Filtros
        public long? IdcTransportadora { get; init; }
        public int? StatusCode { get; init; }
        public bool? SomenteAtrasadas { get; init; }
        public DateTime? DataInicio { get; init; }
        public DateTime? DataFim { get; init; }
        public string? Numero { get; init; }

        // Paginação e Ordenação
        public int Pagina { get; init; } = 1;
        public int Quantidade { get; init; } = 10;
        public string? OrderBy { get; init; }
        public bool Ascendente { get; init; } = true;
    }
}
