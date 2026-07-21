using SagaPlanner_API.Application.DTOs.LocalServico;
using SagaPlanner_API.Application.Services.LocalServico.Handlers;
using SagaPlanner_API.Domain.Enums;
using SagaPlanner_API.Infrastructure.Repository;

namespace SagaPlanner_API.Application.Services.LocalServico
{
    public class LocalServicoService
    {
        private readonly Dictionary<int, IAtendimentoHandler> _handlers;
        private readonly AgendamentoRepository _agendamentoRepository;
        private readonly PackageGatewayService _gatewayService;

        public LocalServicoService(
            Handlers.PesagemAtendimentoHandler pesagemHandler,
            Handlers.ChecklistAtendimentoHandler checklistHandler,
            Handlers.BoxAtendimentoHandler boxHandler,
            AgendamentoRepository agendamentoRepository,
            PackageGatewayService gatewayService)
        {
            _handlers = new Dictionary<int, IAtendimentoHandler>
            {
                { (int)TipoLocalEnum.Pesagem, pesagemHandler },
                { (int)TipoLocalEnum.Checklist, checklistHandler },
                { (int)TipoLocalEnum.Box, boxHandler }
            };
            _agendamentoRepository = agendamentoRepository;
            _gatewayService = gatewayService;
        }

        public async Task AssociarVeiculoAoLocal(long idcAgendamento, long idcLocalServico)
        {
            await _agendamentoRepository.AssociarLocalAgendamento(idcLocalServico, idcAgendamento);
        }

        public async Task IniciarAtendimento(long idcAgendamento)
        {
            var agendamento = await _agendamentoRepository.ObterAgendamentoPorId(idcAgendamento);
            if (agendamento == null)
            {
                throw new ArgumentException($"Agendamento {idcAgendamento} não encontrado.");
            }
            if (agendamento.IdcFluxoOperacao == null)
            {
                throw new InvalidOperationException($"Agendamento {idcAgendamento} não possui fluxo de operação associado.");
            }

            var proximoServico = await _gatewayService.GetProxSvcAsync((int)idcAgendamento, agendamento.IdcFluxoOperacao.Value);
            if (proximoServico == null)
            {
                throw new InvalidOperationException($"Não foi encontrado um próximo serviço no fluxo para o agendamento {idcAgendamento}.");
            }

            var tipoLocalProximoServico = proximoServico.IdcTipLoc;

            if (_handlers.TryGetValue(tipoLocalProximoServico, out var handler))
            {
                await handler.IniciarAtendimento(idcAgendamento);
            }
            else
            {
                throw new InvalidOperationException($"Tipo de local {tipoLocalProximoServico} não possui atendimento configurado");
            }
        }

        public async Task<AtendimentoResultado> ExecutarAtendimento(long idcAgendamento, object dados)
        {
            var agendamento = await _agendamentoRepository.ObterAgendamentoPorId(idcAgendamento);
            if (agendamento?.Local == null)
            {
                throw new ArgumentException($"Agendamento {idcAgendamento} não encontrado ou sem local associado");
            }
            if (agendamento.IdcFluxoOperacao == null)
            {
                throw new InvalidOperationException($"Agendamento {idcAgendamento} não possui fluxo de operação associado.");
            }

            var tipoLocalServico = (int)agendamento.Local.IdcTipoLocal;

            if (_handlers.TryGetValue(tipoLocalServico, out var handler))
            {
                var resultado = await handler.ExecutarAtendimento(idcAgendamento, dados);

                return new AtendimentoResultado(
                    TipoAtendimento: GetTipoAtendimentoNome(tipoLocalServico),
                    Status: resultado.Status,
                    DataExecucao: resultado.DataExecucao,
                    Dados: resultado
                );
            }
            else
            {
                throw new InvalidOperationException($"O tipo de local atual ({tipoLocalServico}) não suporta um atendimento executável.");
            }
        }

        private string GetTipoAtendimentoNome(int tipoLocal)
        {
            return tipoLocal switch
            {
                (int)TipoLocalEnum.Pesagem => "Pesagem",
                (int)TipoLocalEnum.Checklist => "Checklist",
                (int)TipoLocalEnum.Box => "Box",
                _ => "Desconhecido"
            };
        }

        public async Task<TipoAtendimentoResponse> GetTipoAtendimento(long idcAgendamento)
        {
            var agendamento = await _agendamentoRepository.ObterAgendamentoPorId(idcAgendamento);
            if (agendamento?.IdcFluxoOperacao == null)
            {
                return new TipoAtendimentoResponse { TipoAtendimento = "Não suportado" };
            }

            var proximoServico = await _gatewayService.GetProxSvcAsync((int)idcAgendamento, agendamento.IdcFluxoOperacao.Value);
            if (proximoServico == null)
            {
                return new TipoAtendimentoResponse { TipoAtendimento = "Finalizado" };
            }

            var response = new TipoAtendimentoResponse
            {
                TipoAtendimento = GetTipoAtendimentoNome(proximoServico.IdcTipLoc)
            };

            if (proximoServico.IdcTipLoc == (int)TipoLocalEnum.Checklist)
            {
                response.IdcChecklist = await _gatewayService.GetIdcChkLstAsync((int)agendamento.IdcAgendamento, agendamento.IdcFluxoOperacao.Value);
            }

            return response;
        }

        public async Task<int?> GetIdcChecklist(long idcAgendamento)
        {
            var agendamento = await _agendamentoRepository.ObterAgendamentoPorId(idcAgendamento);
            if (agendamento == null)
            {
                throw new ArgumentException("Agendamento não encontrado");
            }

            if (agendamento.IdcFluxoOperacao == null)
            {
                throw new ArgumentException("Fluxo de operação não encontrado");
            }

            var resultado = await _gatewayService.GetIdcChkLstAsync((int)agendamento.IdcAgendamento, (int)agendamento.IdcFluxoOperacao);

            return resultado;
        }

        public class TipoAtendimentoResponse
        {
            public string TipoAtendimento { get; set; } = "Não suportado";
            public int? IdcChecklist { get; set; }
        }
    }
}
