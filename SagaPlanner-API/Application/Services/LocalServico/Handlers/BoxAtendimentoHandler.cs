using SagaPlanner_API.Application.DTOs.LocalServico;
using SagaPlanner_API.Domain.Exceptions;
using SagaPlanner_API.Infrastructure.Repository;
using System.Threading.Tasks;

namespace SagaPlanner_API.Application.Services.LocalServico.Handlers
{
    public class BoxAtendimentoHandler : IAtendimentoHandler
    {
        private readonly AgendamentoRepository _agendamentoRepository;

        public BoxAtendimentoHandler(AgendamentoRepository agendamentoRepository)
        {
            _agendamentoRepository = agendamentoRepository;
        }

        public async Task IniciarAtendimento(long idcAgendamento)
        {
            await _agendamentoRepository.IniciarAtendimentoBox(idcAgendamento);
        }

        public async Task<AtendimentoResultadoBase> ExecutarAtendimento(long idcAgendamento, object dados)
        {
            if (dados is not FinalizarBoxDTO)
            {
                throw new ArgumentException("Dados para finalização de serviço de box inválidos.", nameof(dados));
            }

            await _agendamentoRepository.FinalizarAtendimento(idcAgendamento, 0, string.Empty);
            await _agendamentoRepository.AgendamentoSaida(idcAgendamento);

            return new PatioResultado
            {
                Status = "Concluído",
                DataExecucao = DateTime.Now
            };
        }

        public class PatioResultado : AtendimentoResultadoBase
        {
        }
    }
}