using SagaPlanner_API.Application.DTOs.LocalServico;
using SagaPlanner_API.Infrastructure.Repository;

namespace SagaPlanner_API.Application.Services.LocalServico.Handlers
{
    public class PesagemAtendimentoHandler : IAtendimentoHandler
    {
        private readonly AgendamentoRepository _agendamentoRepository;
        private readonly PackageGatewayService _gatewayService;

        public PesagemAtendimentoHandler(
            AgendamentoRepository agendamentoRepository,
            PackageGatewayService gatewayService)
        {
            _agendamentoRepository = agendamentoRepository;
            _gatewayService = gatewayService;
        }

        public async Task IniciarAtendimento(long idcAgendamento)
        {
            await _agendamentoRepository.IniciarAtendimento(idcAgendamento);
        }

        public async Task<AtendimentoResultadoBase> ExecutarAtendimento(long idcAgendamento, object dados)
        {
            if (dados is not PesagemDTO pesagemDto)
            {
                throw new ArgumentException("Dados inválidos para atendimento de pesagem");
            }

            await _agendamentoRepository.FinalizarAtendimento(
                idcAgendamento,
                pesagemDto.Peso,
                pesagemDto.Observacao ?? string.Empty);


            await _agendamentoRepository.AgendamentoSaida(idcAgendamento);

            return new PesagemResultado
            {
                Status = "Concluído",
                DataExecucao = DateTime.Now,
                Peso = pesagemDto.Peso,
                Observacao = pesagemDto.Observacao
            };
        }
    }

    public class PesagemResultado : AtendimentoResultadoBase
    {
        public int Peso { get; set; }
        public string? Observacao { get; set; }
    }
}
