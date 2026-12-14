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
        /// <summary>Só ordens deste agrupamento (NUMAGP, texto exato, como no WMS).</summary>
        public string? NumeroAgrupamento { get; init; }
        /// <summary>1 = Carga, 2 = Descarga.</summary>
        public int? TipoOperacao { get; init; }
        public int? IdcRota { get; init; }
        /// <summary>Só ordens sem rota. Ignora <see cref="IdcRota"/>.</summary>
        public bool? SemRota { get; init; }
        public int? IdcFluxoOperacao { get; init; }
        /// <summary>Só ordens sem fluxo de operação. Ignora <see cref="IdcFluxoOperacao"/>.</summary>
        public bool? SemFluxo { get; init; }

        // Paginação e Ordenação
        public int Pagina { get; init; } = 1;
        public int Quantidade { get; init; } = 10;
        public string? OrderBy { get; init; }
        public bool Ascendente { get; init; } = true;
    }
}
