using SagaPlanner_API.Application.DTOs.Transportadora.Requests;
using SagaPlanner_API.Domain.Entities;
using SagaPlanner_API.Domain.Exceptions;
using SagaPlanner_API.Infrastructure.Repository;

namespace SagaPlanner_API.Application.Services
{
    public class TransportadoraService
    {
        private readonly TransportadoraRepository _transportadoraRepository;
        private readonly MotoristaRepository _motoristaRepository;
        private readonly JsonLocalizationService _localizer;

        public TransportadoraService(TransportadoraRepository transportadoraRepository,
                                     MotoristaRepository motoristaRepository,
                                     JsonLocalizationService localizer)
        {
            _transportadoraRepository = transportadoraRepository;
            _motoristaRepository = motoristaRepository;
            _localizer = localizer;
        }

        public async Task<IEnumerable<Transportadora>> ObterTransportadorasPorEmpresa(long idcEmpresa)
        {
            return await _transportadoraRepository.ObterTodosPorEmpresa(idcEmpresa);
        }

        public async Task<Transportadora> ObterTransportadoraPorId(long idcTransportadora)
        {
            var transportadora = await _transportadoraRepository.ObterPorId(idcTransportadora);
            if (transportadora == null)
            {
                throw new NoContentException();
            }
            return transportadora;
        }

        public async Task<Transportadora> CriarTransportadora(Transportadora transportadora)
        {
            transportadora.DataCriacao = DateTime.Now;
            transportadora.CodigoDst = 1;
            transportadora.IdcTipoMensagem = 1;

            return await _transportadoraRepository.CadastrarTransportadora(transportadora);
        }

        public async Task DeletarTransportadora(int id)
        {
            var motoristas = await _motoristaRepository.ObterPorTransportadoraAtivo(id);
            if (motoristas.Any())
            {
                throw new Exception(_localizer["TransportadoraDeleteError"]);
            }
            await _transportadoraRepository.DeletarTransportadora(id);
        }

        public async Task AtualizarTransportadora(long id, TransportadoraRequestDTO TransportadoraUpdateRequest)
        {


            var transportadoraExistente = await _transportadoraRepository.ObterPorId(id);
            if (transportadoraExistente == null)
            {
                throw new NoContentException();
            }

            transportadoraExistente.CodigoProprietario = TransportadoraUpdateRequest.CodigoProprietario;
            transportadoraExistente.NomeTransportadora = TransportadoraUpdateRequest.NomeTransportadora;
            transportadoraExistente.NumeroCelular1 = TransportadoraUpdateRequest.NumeroCelular1;
            transportadoraExistente.NumeroCelular2 = TransportadoraUpdateRequest.NumeroCelular2;
            transportadoraExistente.Email = TransportadoraUpdateRequest.Email;
            transportadoraExistente.CodigoIdtProprietario = TransportadoraUpdateRequest.CodigoIdtProprietario;
            transportadoraExistente.Observacao = TransportadoraUpdateRequest.Observacao;
            transportadoraExistente.MensagemWeb = TransportadoraUpdateRequest.MensagemWeb;

            await _transportadoraRepository.SalvarTransportadora();
        }
    }



}

