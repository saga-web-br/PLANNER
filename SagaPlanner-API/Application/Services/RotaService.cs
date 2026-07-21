using Microsoft.EntityFrameworkCore;
using SagaPlanner_API.Application.DTOs.Rota;
using SagaPlanner_API.Domain.Entities;
using SagaPlanner_API.Domain.Exceptions;
using SagaPlanner_API.Infrastructure.Repository;

namespace SagaPlanner_API.Application.Services
{
    public class RotaService
    {
        private readonly RotaRepository _rotaRepository;

        public RotaService(RotaRepository rotaRepository)
        {
            _rotaRepository = rotaRepository;
        }

        public async Task<IEnumerable<Rota>> ObterRotas()
        {
            var rotas = await _rotaRepository.ObterRotas();

            if (!rotas.Any())
                throw new Exception("Nenhuma rota cadastrada.");

            return rotas;
        }

        public async Task<IEnumerable<Rota>> ObterRotasPorTransportadora(long idcTransportadora)
        {
            var rotas = await _rotaRepository.ObterRotasPorTransportadora(idcTransportadora);

            return rotas;
        }

        public async Task<Rota> CadastrarRotaAsync(RotaRequest rotaRequest)
        {
            var novaRota = new Rota
            {
                CodigoRota = rotaRequest.CodigoRota,
                NomeRota = rotaRequest.NomeRota,
                IdcTransportadora = rotaRequest.IdcTransportadora,
                FaixasCep = new List<AssociarRota>()
            };

            await _rotaRepository.AdicionarRota(novaRota);

            var faixas = rotaRequest.FaixasCep.Select(f => new AssociarRota
            {
                CodigoCepInicial = f.CodigoCepInicial,
                CodigoCepFinal = f.CodigoCepFinal,
                IdcRota = novaRota.IdcRota
            }).ToList();

            await _rotaRepository.AdicionarFaixas(faixas);

            return novaRota;
        }

        public async Task AtualizarRotaAsync(int id, RotaRequest rota)
        {
            if (id != rota.IdcRota)
                throw new BadRequestException("ID Inválido.");

            var rotaExistente = await _rotaRepository.ObterRotaPorId(id);
            if (rotaExistente == null)
                throw new NoContentException();

            rotaExistente.CodigoRota = rota.CodigoRota;
            rotaExistente.NomeRota = rota.NomeRota;
            rotaExistente.IdcTransportadora = rota.IdcTransportadora;

            await _rotaRepository.SalvarRota();

            var faixas = rota.FaixasCep.Select(f => new AssociarRota
            {
                CodigoCepInicial = f.CodigoCepInicial,
                CodigoCepFinal = f.CodigoCepFinal,
                IdcRota = id,

            }).ToList();

            await _rotaRepository.AdicionarFaixas(faixas);
        }

        public async Task DeletarRotaAsync(int idRota)
        {
            var rota = await _rotaRepository.ObterRotaPorId(idRota);
            var faixas = await _rotaRepository.ObterFaixaPorId(idRota);
            if (rota == null)
                throw new Exception("Rota não encontrada!");
            await _rotaRepository.RemoverRota(rota);
            if (faixas != null)
            {
                await _rotaRepository.RemoverFaixas(faixas);
            }
            await _rotaRepository.SalvarRota();

        }
    }
}
