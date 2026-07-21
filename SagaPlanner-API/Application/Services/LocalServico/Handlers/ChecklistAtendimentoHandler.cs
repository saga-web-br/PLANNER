using SagaPlanner_API.Application.DTOs.LocalServico;
using SagaPlanner_API.Application.DTOs.Agendamento.Shared;
using SagaPlanner_API.Infrastructure.Repository;
using SagaPlanner_API.Infrastructure.Repositories;
using SagaPlanner_API.Domain.Entities;
using SagaPlanner_API.Domain.Enums;

namespace SagaPlanner_API.Application.Services.LocalServico.Handlers
{
    public class ChecklistAtendimentoHandler : IAtendimentoHandler
    {
        private readonly ChecklistRepository _checklistRepository;
        private readonly AgendamentoRepository _agendamentoRepository;
        private readonly FluxoOperacaoRepository _fluxoOperacaoRepository;

        public ChecklistAtendimentoHandler(
            ChecklistRepository checklistRepository,
            AgendamentoRepository agendamentoRepository,
            FluxoOperacaoRepository fluxoOperacaoRepository)
        {
            _checklistRepository = checklistRepository;
            _agendamentoRepository = agendamentoRepository;
            _fluxoOperacaoRepository = fluxoOperacaoRepository;
        }

        public async Task IniciarAtendimento(long idcAgendamento)
        {
            await _agendamentoRepository.IniciarAtendimento(idcAgendamento);
        }

        public async Task<AtendimentoResultadoBase> ExecutarAtendimento(long idcAgendamento, object dados)
        {
            if (dados is not ChecklistDetalhadoDTO checklistDto)
            {
                throw new ArgumentException("Dados inválidos para atendimento de checklist - esperado ChecklistDetalhadoDTO com respostas completas");
            }

            var agendamento = await _agendamentoRepository.ObterAgendamentoPorId(idcAgendamento);
            if (agendamento == null)
            {
                throw new ArgumentException($"Agendamento {idcAgendamento} não encontrado");
            }

            if (!agendamento.IdcFluxoOperacao.HasValue)
            {
                throw new ArgumentException("Agendamento não possui fluxo de operação associado");
            }

            if (!agendamento.IdcLocal.HasValue)
            {
                throw new ArgumentException("Agendamento não possui local associado");
            }

            var idcChecklist = checklistDto.IdcChecklist ?? 0;

            if (idcChecklist == 0)
            {
                throw new ArgumentException("IdcChecklist é obrigatório nos dados do checklist");
            }

            var checklist = await _checklistRepository.GetById(idcChecklist);
            if (checklist == null)
            {
                throw new ArgumentException($"Checklist {idcChecklist} não encontrado");
            }

            // todo: puxar checklist do próximo serviço
            var fluxo = await _fluxoOperacaoRepository.ObterPorIdComServicos(agendamento.IdcFluxoOperacao.Value);
            if (fluxo != null)
            {
                var servicoChecklist = fluxo.Servicos.FirstOrDefault(s => s.IdcTipoLocal == (int)TipoLocalEnum.Checklist);
                if (servicoChecklist != null && servicoChecklist.IdcChecklist.HasValue)
                {
                    Console.WriteLine($"Debug: Checklist configurado no fluxo: {servicoChecklist.IdcChecklist.Value}");
                    if (servicoChecklist.IdcChecklist.Value != idcChecklist)
                    {
                        Console.WriteLine($"Warning: Checklist enviado ({idcChecklist}) difere do configurado no fluxo ({servicoChecklist.IdcChecklist.Value})");
                    }
                }
                else
                {
                    throw new ArgumentException($"Serviço checklist não encontrado");
                }
            }

            var movimentacaoAtiva = await _agendamentoRepository.BuscarMovimentacaoAgendamento(
                idcAgendamento,
                agendamento.IdcLocal.Value,
                (int)SituacaoAtividadeMovimentacaoAgendamento.Executando);

            if (movimentacaoAtiva == null)
            {
                throw new InvalidOperationException($"Nenhuma movimentação de local em execução encontrada para o agendamento {idcAgendamento}.");
            }

            var pontuacaoTotal = await CalcularPontuacaoTotal(checklistDto.Respostas);

            // criar cabeçalho da movimentação do checklist
            var cabecalho = new MovimentacaoCabecalhoCheckList
            {
                IdcChecklist = idcChecklist,
                IdcSituacaoCheckList = 3, // finalizada
                IdcLocalAtividade = (int)movimentacaoAtiva.IdcLocAtv,
                IdcUsuario = checklistDto.IdcUsuario,
                DataLancamento = DateTime.Now,
                TextoObservacao = checklistDto.ObservacaoGeral ?? "",
                NumeroPeso = pontuacaoTotal
            };

            var cabecalhoSalvo = await _checklistRepository.CriarCabecalhoMovimentacao(cabecalho);

            var respostasProcessadas = new List<RespostaProcessadaDTO>();
            foreach (var resposta in checklistDto.Respostas)
            {
                var relacaoOpcao = await _checklistRepository.ObterRelacaoPorPerguntaEOpcao(
                    resposta.IdcPerChkLst,
                    resposta.IdcPerguntaResposta);

                if (relacaoOpcao == null)
                {
                    Console.WriteLine($"Aviso: Não encontrada relação para Pergunta ID {resposta.IdcPerChkLst} e Opção ID {resposta.IdcPerguntaResposta}. Resposta não salva.");
                    continue;
                }

                var relacaoMovimentacao = new RelacaoMovimentacaoRespostaChecklist
                {
                    IdcCabecalhoCheckList = cabecalhoSalvo.IdcCabecalhoCheckList,
                    IdcPerguntaRespostaChecklist = relacaoOpcao.IdcRelPerRspChkLst,
                    TextoObservacao = resposta.ObservacaoResposta ?? ""
                };

                await _checklistRepository.CriarRespostaMovimentacao(relacaoMovimentacao);

                var dadosResposta = await _checklistRepository.ObterDadosResposta(relacaoOpcao.IdcRelPerRspChkLst);
                if (dadosResposta != null)
                {
                    respostasProcessadas.Add(new RespostaProcessadaDTO(
                        IdcPergunta: dadosResposta.IdcPergunta,
                        TextoPergunta: dadosResposta.TextoPergunta,
                        TextoResposta: dadosResposta.TextoResposta,
                        Pontos: dadosResposta.Pontos,
                        ObservacaoResposta: resposta.ObservacaoResposta
                    ));
                }
            }

            await _agendamentoRepository.FinalizarAtendimento(
                idcAgendamento,
                pontuacaoTotal,
                checklistDto.ObservacaoGeral ?? "",
                cabecalhoSalvo.IdcCabecalhoCheckList);

            await _agendamentoRepository.AgendamentoSaida(idcAgendamento);

            return new ChecklistResultado
            {
                Status = "Concluído",
                DataExecucao = DateTime.Now,
                Pontuacao = pontuacaoTotal,
                PontuacaoMaxima = checklist.MaxPontos ?? 0,
                RespostasProcessadas = respostasProcessadas
            };
        }

        private async Task<int> CalcularPontuacaoTotal(List<RespostaChecklistDTO> respostas)
        {
            int pontuacaoTotal = 0;

            foreach (var resposta in respostas)
            {
                if (resposta.IdcPerChkLst == 0) continue;

                var relacao = await _checklistRepository.ObterRelacaoPorPerguntaEOpcao(
                    resposta.IdcPerChkLst,
                    resposta.IdcPerguntaResposta);

                if (relacao != null)
                {
                    pontuacaoTotal += relacao.ValorPontos;
                }
                else
                {
                    Console.WriteLine($"Aviso: Não encontrada relação para Pergunta ID {resposta.IdcPerChkLst} e Opção ID {resposta.IdcPerguntaResposta}. Pontuação não adicionada.");
                }
            }

            return pontuacaoTotal;
        }
    }

    public class ChecklistResultado : AtendimentoResultadoBase
    {
        public int Pontuacao { get; set; }
        public int PontuacaoMaxima { get; set; }
        public List<RespostaProcessadaDTO> RespostasProcessadas { get; set; } = new();
    }
}
