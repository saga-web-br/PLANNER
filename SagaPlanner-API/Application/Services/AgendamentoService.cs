using SagaPlanner_API.Application.DTOs.Agendamento;
using SagaPlanner_API.Application.DTOs.Agendamento.Requests;
using SagaPlanner_API.Application.DTOs.Agendamento.Responses;
using SagaPlanner_API.Application.DTOs.Agendamento.Shared;
using SagaPlanner_API.Application.DTOs.Ordem.Responses;
using SagaPlanner_API.Application.DTOs.Wms;
using SagaPlanner_API.Application.Services;
using SagaPlanner_API.Domain.Entities;
using SagaPlanner_API.Domain.Exceptions;
using SagaPlanner_API.Infrastructure.Repository;
using SagaPlanner_API.Models.DTOs.Relatorios;
using SagaPlanner_API.Repository;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using static SagaPlanner_API.Infrastructure.Repository.OrdemRepository;

namespace SagaPlanner_API.Application.Services
{
    public class AgendamentoService
    {
        private readonly AgendamentoRepository _agendamentoRepository;
        private readonly OrdemRepository _ordemRepository;
        private readonly RelatorioRepository _relatorioRepository;
        private readonly RelatorioAbertosRepository _relatorioAbertosRepository;
        private readonly IndicadoresDiariosRepository _indicadoresDiariosRepository;
        private readonly RelatorioOrdensRepository _relatorioOrdensRepository;
        private readonly NotificacaoService _notificacaoService;
        private readonly PackageGatewayService _packageGatewayService;
        private readonly WmsService _wmsService;

        public AgendamentoService(
            AgendamentoRepository agendamentoRepository,
            OrdemRepository ordemRepository,
            RelatorioRepository relatorioRepository,
            RelatorioAbertosRepository relatorioAbertosRepository,
            IndicadoresDiariosRepository indicadoresDiariosRepository,
            RelatorioOrdensRepository relatorioOrdensRepository,
            NotificacaoService notificacaoService,
            PackageGatewayService packageGatewayService,
            WmsService wmsService
        )
        {
            _agendamentoRepository = agendamentoRepository;
            _ordemRepository = ordemRepository;
            _relatorioRepository = relatorioRepository;
            _relatorioAbertosRepository = relatorioAbertosRepository;
            _indicadoresDiariosRepository = indicadoresDiariosRepository;
            _relatorioOrdensRepository = relatorioOrdensRepository;
            _notificacaoService = notificacaoService;
            _packageGatewayService = packageGatewayService;
            _wmsService = wmsService;
        }

        public async Task<IEnumerable<AgendamentoResponse>> ObterAgendamentos(long idcSite, FiltroAgendamentoDTO filtro)
        {
            return await _agendamentoRepository.ObterAgendamentos(idcSite, filtro);
        }

        public async Task<List<AgendamentoPortaria>> ObterAgendamentosPortaria(int idcSite)
        {
            return await _agendamentoRepository.ObterAgendamentosPortaria(idcSite);
        }

        public async Task<AgendamentoResponse> AgendamentoPorId(long idcAgendamento)
        {
            var agendamento = await _agendamentoRepository.ObterAgendamentoPorId(idcAgendamento);
            return agendamento ?? throw new NoContentException();
        }

        public async Task<object> AgendamentosEsperandoEmSite(int idcSite, int idcTipoOperacao, int? idcTipoLocal)
        {
            var agendamentos = await _packageGatewayService.GetAgendamentosEmEsperaAsync(idcSite, idcTipoOperacao, idcTipoLocal ?? 1);
            return agendamentos;
        }

        public async Task<AgendamentoResponse> AgendamentoPorIdentificador(string tipo, string identificador, long idcSite, long idcEmpresa, int intervaloHoras, string includes)
        {
            var agendamento = await _agendamentoRepository.ObterAgendamentoPorIdentificador(tipo, identificador, idcSite, idcEmpresa, intervaloHoras, includes);
            return agendamento ?? throw new NoContentException();
        }

        public async Task<IEnumerable<OrdemResponseDTO>> OrdensDoAgendamento(long idcAgendamento)
        {
            return await _ordemRepository.ObterDtosPorAgendamento(idcAgendamento);
        }

        public async Task<(long IdcAgendamento, ResultadoWms Wms)> CriarAgendamento(AgendamentoCreateDTO dto)
        {
            if (!dto.IdcOrdens.Any())
            {
                throw new BadRequestException("Agendamento precisa de ter ordens.");
            }

            var agendamento = new Agendamento
            {
                IdcSite = dto.IdcSite,
                CodigoAgendamento = dto.CodigoAgendamento,
                Data = dto.Data,
                IdcTransportadora = dto.IdcTransportadora,
                Observacao = dto.Observacao,
                IdcVeiculo = dto.IdcVeiculo,
                IdcMotorista = dto.IdcMotorista,
                IdcRota = dto.IdcRota,
                SituacaoAgendamento = dto.SituacaoAgendamento,
                IdcTipoPedido = dto.IdcTipoPedido,
                IDCUsuarioCriacao = dto.IDCUsuarioCriacao,
                IdcFluxoOperacao = dto.IdcFluxoOperacao
            };

            await _agendamentoRepository.ValidarAgendamento(agendamento);
            long idcAgendamento = await _agendamentoRepository.CriarAgendamento(agendamento);

            if (dto.IdcOrdens != null && dto.IdcOrdens.Any())
            {
                await _ordemRepository.AssociarOrdensAgendamento(dto.IdcOrdens, new AgendamentoAssociacaoDTO(idcAgendamento, agendamento.Data));
            }

            _notificacaoService.EnviarNotificacaoCriacaoAgendamento(idcAgendamento);

            return (idcAgendamento, await _wmsService.AvisarAgendamento(idcAgendamento));
        }

        public async Task<Local> RegistrarChegada(long idcAgendamento)
        {
            Local local = await _agendamentoRepository.AgendamentoChegada(idcAgendamento);
            _notificacaoService.EnviarNotificacaoChegada(idcAgendamento, local.IdcLocal);

            return local;
        }

        public async Task RegistrarSaida(long idcAgendamento)
        {
            var proximoLocal = await _agendamentoRepository.AgendamentoSaida(idcAgendamento);
            _notificacaoService.EnviarNotificacaoSaida(idcAgendamento);
        }

        public async Task<IEnumerable<PackageGatewayService.AgendamentoEmEsperaDTO>> ObterAgendamentosAguardandoServico(int idcSite, int idcTipoLocal)
        {
            return await _packageGatewayService.GetAgendamentosAguardandoServicoAsync(idcSite, idcTipoLocal);
        }

        public async Task IniciarAtendimento(long idcAgendamento)
        {
            await _agendamentoRepository.IniciarAtendimento(idcAgendamento);
        }

        public async Task FinalizarAtendimento(long idcAgendamento, int valor, string observacao)
        {
            await _agendamentoRepository.FinalizarAtendimento(idcAgendamento, valor, observacao);
            await _agendamentoRepository.AgendamentoSaida(idcAgendamento);

            // pra escrever na movimentação de local


            //_notificacaoService.EnviarNotificacaoFinalizacaoAtendimento(idcAgendamento, idcLocal);
        }

        public async Task AssociarOrdemAgendamento(long idcOrdem, long idcAgendamento, DateTime? dataAgendamento)
        {
            var listaDeOrdens = new List<long> { idcOrdem };

            if (dataAgendamento.HasValue)
            {
                var dto = new AgendamentoAssociacaoDTO(idcAgendamento, dataAgendamento.Value);
                await _ordemRepository.AssociarOrdensAgendamento(listaDeOrdens, dto);
            }
            else
            {
                await _ordemRepository.AssociarOrdensAgendamento(listaDeOrdens, idcAgendamento);
            }
        }

        public async Task AssociarLocalAgendamento(long idcLocal, long idcAgendamento)
        {
            await _agendamentoRepository.AssociarLocalAgendamento(idcLocal, idcAgendamento);

            _notificacaoService.EnviarNotificacaoChamadaLocal(idcAgendamento, idcLocal);
        }

        public async Task AtualizarAgendamento(long idcAgendamento, AgendamentoUpdateDTO agendamentoDTO)
        {
            var agendamentoExistente = await _agendamentoRepository.ObterAgendamentoPorIdInterno(idcAgendamento);
            if (agendamentoExistente == null)
            {
                throw new NoContentException();
            }

            agendamentoExistente.IdcSite = agendamentoDTO.IdcSite;
            agendamentoExistente.CodigoAgendamento = agendamentoDTO.CodigoAgendamento ?? agendamentoExistente.CodigoAgendamento;
            agendamentoExistente.Observacao = agendamentoDTO.Observacao ?? agendamentoExistente.Observacao;
            agendamentoExistente.IdcTransportadora = agendamentoDTO.IdcTransportadora ?? agendamentoExistente.IdcTransportadora;
            agendamentoExistente.IdcVeiculo = agendamentoDTO.IdcVeiculo ?? agendamentoExistente.IdcVeiculo;
            agendamentoExistente.IdcMotorista = agendamentoDTO.IdcMotorista ?? agendamentoExistente.IdcMotorista;
            agendamentoExistente.DataChegada = agendamentoDTO.DataChegada ?? agendamentoExistente.DataChegada;
            agendamentoExistente.Data = agendamentoDTO.Data != default ? agendamentoDTO.Data : agendamentoExistente.Data;
            agendamentoExistente.SituacaoAgendamento = agendamentoDTO.SituacaoAgendamento ?? agendamentoExistente.SituacaoAgendamento;
            agendamentoExistente.IdcTipoPedido = agendamentoDTO.IdcTipoPedido ?? agendamentoExistente.IdcTipoPedido;
            agendamentoExistente.IdcLocal = agendamentoDTO.IdcLocal ?? agendamentoExistente.IdcLocal;
            agendamentoExistente.IdcRota = agendamentoDTO.IdcRota ?? agendamentoExistente.IdcRota;
            agendamentoExistente.IdcFluxoOperacao = agendamentoDTO.IdcFluxoOperacao ?? agendamentoExistente.IdcFluxoOperacao;

            await _agendamentoRepository.ValidarAgendamento(agendamentoExistente);
            await _agendamentoRepository.AtualizarAgendamento(agendamentoExistente);

            if (agendamentoDTO.IdcOrdens != null)
            {
                await _ordemRepository.DesassociarOrdensAgendamento(idcAgendamento);

                if (agendamentoDTO.IdcOrdens.Any())
                {
                    await _ordemRepository.AssociarOrdensAgendamento(
                        agendamentoDTO.IdcOrdens,
                        new AgendamentoAssociacaoDTO(idcAgendamento, agendamentoDTO.Data != default ? agendamentoDTO.Data : agendamentoExistente.Data)
                    );
                }
            }
        }

        public async Task DeletarAgendamento(long idcAgendamento)
        {
            var agendamentoExistente = await _agendamentoRepository.ObterAgendamentoPorIdInterno(idcAgendamento);
            if (agendamentoExistente == null)
            {
                throw new NoContentException();
            }

            await _agendamentoRepository.DeletarAgendamento(idcAgendamento);
            await _ordemRepository.DesassociarOrdensAgendamento(idcAgendamento);
        }

        public async Task CancelarAgendamento(long idcAgendamento)
        {
            var agendamentoExistente = await _agendamentoRepository.ObterAgendamentoPorIdInterno(idcAgendamento);
            if (agendamentoExistente == null)
            {
                throw new NoContentException();
            }

            await _agendamentoRepository.CancelarAgendamento(idcAgendamento);
            await _ordemRepository.DesassociarOrdensAgendamento(idcAgendamento);
        }

        public async Task DesassociarOrdemAgendamento(long idcOrdem)
        {
            var ordem = await _ordemRepository.ObterPorId(idcOrdem);
            if (ordem == null)
            {
                throw new NotFoundException($"Ordem com ID {idcOrdem} não encontrada.");
            }

            if (ordem.IdcAgendamento.HasValue)
            {
                await _ordemRepository.DesassociarOrdensAgendamento(ordem.IdcAgendamento.Value);
            }
        }

        public async Task<IEnumerable<HistoricoAgendamentoDTO>> ObterHistoricoAsync(DateTime? inicio, DateTime? fim, string tipo, long idsite)
        {
            return await _relatorioRepository.ObterHistoricoAsync(inicio, fim, tipo, idsite);
        }

        public Task<IEnumerable<RelatorioAbertosDTO>> ObterRelatorioAbertosAsync(
            long idcSite, DateTime? data, int? idTransportadora, int? idMotorista, long? idVeiculo)
            => _relatorioAbertosRepository.ListarAsync(
                idcSite, data?.Date, idTransportadora, idMotorista, idVeiculo);

        private const int SIT_AGD_FIM6 = 6;
        private const int SIT_AGD_CNF1 = 1;
        private const int SIT_AGD_CAN3 = 3;

        public Task<IEnumerable<IndicadoresDiariosDTO>> ObterIndicadoresDiariosAsync(
            long idcSite, DateTime dataIni, DateTime dataFim, int? idTipoOperacao)
            => _indicadoresDiariosRepository.ListarAsync(
                idcSite, dataIni.Date, dataFim.Date, idTipoOperacao,
                SIT_AGD_FIM6, SIT_AGD_CNF1, SIT_AGD_CAN3);

        public Task<IEnumerable<RelatorioOrdensDTO>> ObterOrdensPendentesAsync(
            long idcSite, int statusPendente, int? idTipoOperacao)
            => _relatorioOrdensRepository.ListarPendentesAsync(idcSite, statusPendente, idTipoOperacao);

        public async Task<object> Teste()
        {
            return await _packageGatewayService.GetFlxLocSvcAsync(603);
        }
    }
}
