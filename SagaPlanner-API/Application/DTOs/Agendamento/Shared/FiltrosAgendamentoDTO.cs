namespace SagaPlanner_API.Application.DTOs.Agendamento.Shared
{
    public record FiltroAgendamentoDTO
    {
        public long? IdcTransportadora { get; init; }
        public int? SituacaoAgendamento { get; init; }
        public long? IdcLocal { get; init; }
        public bool ApenasSemLocal { get; init; } = false;

        public int? IntervaloMinutos { get; init; }

        public bool IncluirFinalizados { get; init; } = false;

        public string Includes { get; set; } = "";
    }
}
