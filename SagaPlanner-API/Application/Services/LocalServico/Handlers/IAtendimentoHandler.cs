using SagaPlanner_API.Application.DTOs.LocalServico;

namespace SagaPlanner_API.Application.Services.LocalServico.Handlers
{
    public interface IAtendimentoHandler
    {
        Task IniciarAtendimento(long idcAgendamento);
        Task<AtendimentoResultadoBase> ExecutarAtendimento(long idcAgendamento, object dados);
    }

    public abstract class AtendimentoResultadoBase
    {
        public string Status { get; set; } = string.Empty;
        public DateTime DataExecucao { get; set; }
    }
}
