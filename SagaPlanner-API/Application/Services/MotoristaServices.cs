using SagaPlanner_API.Configuration;
using SagaPlanner_API.Repository;
using SagaPlanner_API.Application.DTOs.Motorista;
using SagaPlanner_API.Domain.Entities;
using SagaPlanner_API.Domain.Exceptions;
using SagaPlanner_API.Infrastructure.Repository;
using SagaPlanner_API.Services;
using Microsoft.EntityFrameworkCore;

namespace SagaPlanner_API.Application.Services
{
    public class MotoristaService
    {
        private readonly MotoristaRepository _motoristaRepository;
        private readonly TransportadoraRepository _transportadoraRepository;
        private readonly JsonLocalizationService _localizer;
        private readonly EmpresaRepository _empresaRepository;
        private readonly NotificacaoService _notificacaoService;

        public MotoristaService(MotoristaRepository motoristaRepository, TransportadoraRepository transportadoraRepository, 
            JsonLocalizationService localizer, EmpresaRepository empresaRepository,
            NotificacaoService notificacaoService)
        {
            _motoristaRepository = motoristaRepository;
            _transportadoraRepository = transportadoraRepository;
            _localizer = localizer;
            _empresaRepository = empresaRepository;
            _notificacaoService = notificacaoService;
        }

        // GET
        public async Task<IEnumerable<MotoristaResponseDTO>> ObterMotoristas(long? idcTransportadora, long idcEmpresa)
        {
            IEnumerable<MotoristaResponseDTO> result;

            if (idcTransportadora.HasValue)
            {
                result = await _motoristaRepository.ObterTodosPorTransportadora(idcTransportadora.Value);
            }
            else
            {
                result = await _motoristaRepository.ObterTodasTransportadorasPorEmpresa(idcEmpresa);
            }

            return result;
        }


        public async Task<IEnumerable<Motorista>> ObterMotoristasPorTransportadoraAtivos(long idcTransportadora)
        {
            return await _motoristaRepository.ObterPorTransportadoraAtivo(idcTransportadora);
        }

        public async Task<Motorista> ObterMotoristaPorId(int idcMotorista)
        {
            var motorista = await _motoristaRepository.ObterPorId(idcMotorista);
            if (motorista == null)
            {
                throw new NoContentException();
            }
            return motorista;
        }

        // POST
        public async Task<Motorista> CriarMotorista(Motorista motorista)
        {
            motorista.DataCriacao = DateTime.Now;
            motorista.IsAtividade = true;
            motorista.CodigoAtivo = 1;

            if (string.IsNullOrEmpty(motorista.CPF))
                throw new Exception(_localizer["Motorista:CpfObrigatorio"]);

            if (string.IsNullOrWhiteSpace(motorista.CarteiraHabilitacao) || string.IsNullOrWhiteSpace(motorista.DescricaoCarteiraHabilitacao) || string.IsNullOrWhiteSpace(motorista.DataValidade.ToString()))
            {
                throw new Exception(_localizer["Motorista:MensagemCNH"]);
            }

            var motoristaCriado = await _motoristaRepository.CadastrarMotorista(motorista);
            

            _notificacaoService.EnviarNotificacaoCriacaoMotorista(motoristaCriado.IdcMotorista);

            return motoristaCriado;
        }

        public async Task<List<Motorista>> CriarMotoristaImportacao(List<MotoristaRequest> motoristasRequest)
        {
            if (motoristasRequest == null || !motoristasRequest.Any())
                return new List<Motorista>();

            // Busca todas as transportadoras de uma vez
            var codigosTransportadoras = motoristasRequest
                .Select(m => m.CodigoTransportadora)
                .Distinct()
                .ToList();

            var transportadoras = await _transportadoraRepository.ObterPorCodigosTransportadora(codigosTransportadoras);
            var motoristasCriados = new List<Motorista>();

            foreach (var req in motoristasRequest)
            {
                var transportadora = transportadoras
                    .FirstOrDefault(t => t.CodigoProprietario == req.CodigoTransportadora);

                if (transportadora == null)
                    throw new NotFoundException($"Transportadora com código {req.CodigoTransportadora} não encontrada.");

                var motorista = new Motorista
                {
                    NomeMotorista = req.NomeMotorista,
                    CPF = req.CPF,
                    NumeroCelular1 = req.NumeroCelular1,
                    NumeroCelular2 = req.NumeroCelular2,
                    Email = req.Email,
                    CarteiraHabilitacao = req.CarteiraHabilitacao,
                    DescricaoCarteiraHabilitacao = req.DescricaoCarteiraHabilitacao,
                    DataValidade = req.DataValidade,
                    Observacao = req.Observacao,
                    DataCriacao = DateTime.Now,
                    IsAtividade = true,
                    CodigoAtivo = 1,
                    IdcTransportadora = transportadora.IdcTransportadora
                };

                motoristasCriados.Add(motorista);
            }

            var motoristasSalvos = await _motoristaRepository.CadastrarMotoristasImportacao(motoristasCriados);

            foreach(var motorista in motoristasSalvos)
            {
                _notificacaoService.EnviarNotificacaoCriacaoMotorista(motorista.IdcMotorista);
            }
            return motoristasSalvos;
        }

        // PUT
        public async Task AtualizarMotorista(long id, Motorista motoristaUpdateRequest)
        {
            if (id != motoristaUpdateRequest.IdcMotorista)
            {
                throw new BadRequestException("ID Inválido.");
            }

            var motoristaExistente = await _motoristaRepository.ObterPorIdInterno(id);
            if (motoristaExistente == null)
            {
                throw new NoContentException();
            }

            motoristaExistente.NomeMotorista = motoristaUpdateRequest.NomeMotorista;
            motoristaExistente.CPF = motoristaUpdateRequest.CPF;
            motoristaExistente.IdcTransportadora = motoristaUpdateRequest.IdcTransportadora;
            motoristaExistente.NumeroCelular1 = motoristaUpdateRequest.NumeroCelular1;
            motoristaExistente.NumeroCelular2 = motoristaUpdateRequest.NumeroCelular2;
            motoristaExistente.Email = motoristaUpdateRequest.Email;
            motoristaExistente.CarteiraHabilitacao = motoristaUpdateRequest.CarteiraHabilitacao;
            motoristaExistente.Observacao = motoristaUpdateRequest.Observacao;
            motoristaExistente.DescricaoCarteiraHabilitacao = motoristaUpdateRequest.DescricaoCarteiraHabilitacao;
            motoristaExistente.DataValidade = motoristaUpdateRequest.DataValidade;

            await _motoristaRepository.SalvarMotorista();
        }

        public async Task DesativarMotorista(long id)
        {
            var motoristaParaDesativar = await _motoristaRepository.ObterPorIdInterno(id);
            if (motoristaParaDesativar == null)
            {
                throw new NoContentException();
            }

            await _motoristaRepository.DeletarMotorista(motoristaParaDesativar);
        }
    }
}
