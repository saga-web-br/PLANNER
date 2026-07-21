using Dapper;
using Microsoft.EntityFrameworkCore;
using SagaPlanner_API.Application.DTOs.Local;
using SagaPlanner_API.Domain.Entities;
using SagaPlanner_API.Domain.Exceptions;
using SagaPlanner_API.Infrastructure.Repository;
using System.Data;

namespace SagaPlanner_API.Application.Services
{
    public class LocalService
    {
        private readonly LocalRepository _localRepository;

        public LocalService(LocalRepository localRepository)
        {
            _localRepository = localRepository;
        }

        // GETs Local
        public async Task<IEnumerable<LocalResponseDTO>> ObterTodosLocais(long idcSite)
        {
            return await _localRepository.ObterTodos(idcSite);
        }

        public async Task<LocalResponseDTO> ObterLocalPorId(long idc)
        {
            var local = await _localRepository.ObterPorId(idc);
            if (local == null)
            {
                throw new NoContentException();
            }
            return local;
        }

        public async Task<IEnumerable<TipoLocal>> ObterTodosTiposLocais()
        {
            var tipos = await _localRepository.ObterTiposLocal();
            return tipos;
        }

        public async Task<IEnumerable<LocalResponseDTO>> ObterTodosLocaisPorTipoOperacao(long idcSite, string idcTiposOperacao)
        {
            if (string.IsNullOrWhiteSpace(idcTiposOperacao))
            {
                return Enumerable.Empty<LocalResponseDTO>();
            }

            var idsOperacao = idcTiposOperacao
                .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
                .Select(int.Parse)
                .ToList();

            var locais = await _localRepository.ObterLocaisPorTipoOperacao(idcSite, idsOperacao);

            return locais;
        }

        // POST Local
        public async Task<Local> CadastrarLocal(LocalRequestDTO localDto)
        {
            var novoLocal = new Local
            {
                CodigoLocal = localDto.CodigoLocal!,
                IdcSite = localDto.IdcSite,
                IdcTipoLocal = localDto.IdcTipoLocal,
                NomeLocal = localDto.NomeLocal!,
                Latitude = localDto.Latitude!,
                Longitude = localDto.Longitude!,
                QuantidadeMaxVeiculo = localDto.QuantidadeMaxVeiculo,
                NroSequenciaEntrada = localDto.NroSequenciaEntrada,
            };

            var response = await _localRepository.CadastrarLocal(novoLocal);
            return response;
        }

        // PUT Local
        public async Task<Local> AtualizarLocal(int idc, LocalRequestDTO localDto)
        {
            var localExistente = await _localRepository.ObterInterno(idc);
            if (localExistente == null)
            {
                throw new NoContentException();
            }

            localExistente.CodigoLocal = localDto.CodigoLocal;
            localExistente.NomeLocal = localDto.NomeLocal;
            localExistente.Latitude = localDto.Latitude;
            localExistente.Longitude = localDto.Longitude;
            localExistente.IdcTipoLocal = localDto.IdcTipoLocal;
            localExistente.QuantidadeMaxVeiculo = localDto.QuantidadeMaxVeiculo;
            localExistente.NroSequenciaEntrada = localDto.NroSequenciaEntrada;
            localExistente.IdcSite = localDto.IdcSite;

            await _localRepository.AtualizarLocal(localExistente);
            return localExistente;
        }

        // DELETE Local
        public async Task DeletarLocal(int id)
        {
            var localExistente = await _localRepository.ObterInterno(id);
            if (localExistente == null)
            {
                throw new NoContentException();
            }
            await _localRepository.DeletarLocal(id);
        }

        public async Task<IEnumerable<TipoLocalDisponiveis>> ObterLocaisComAgendamento(int idcSite)
        {
            return await _localRepository.ObterLocaisComAgendamento(idcSite);
        }

        public async Task<IEnumerable<LocalResponseDTO>> ObterTodosLocaisPorIdTipo(int idcTipoLocal, int idcSite)
        {
            return await _localRepository.ObterLocaisPorIdTipo(idcTipoLocal, idcSite);
        }

        public async Task<IEnumerable<TipoLocal>> ObterTodosTiposLocais(int idcEmpresa)
        {
            return await _localRepository.ObterTodosTiposLocais(idcEmpresa);
        }
    }
}
