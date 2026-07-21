using Microsoft.EntityFrameworkCore;
using SagaPlanner_API.Domain.Entities;
using SagaPlanner_API.Infrastructure.Data;

namespace SagaPlanner_API.Infrastructure.Repository
{
    public class RotaRepository
    {
        private readonly AppDbContext _context;

        public RotaRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Rota>> ObterRotas()
        {
            var resultado = await (
                from rota in _context.Rotas
                join tr in _context.Transportadoras
                    on rota.IdcTransportadora equals tr.IdcTransportadora
                select new Rota
                {
                    IdcRota = rota.IdcRota,
                    IdcTransportadora = rota.IdcTransportadora,
                    CodigoRota = rota.CodigoRota,
                    NomeRota = rota.NomeRota,
                    FaixasCep = rota.FaixasCep,

                    CodigoProprietario = tr.CodigoProprietario,
                    NomeTransportadora = tr.NomeTransportadora
                }
            ).ToListAsync();

            return resultado;
        }


        public async Task<IEnumerable<Rota>> ObterRotasPorTransportadora(long idcTransportadora)
        {
            return await _context.Rotas
                .Where(r => r.IdcTransportadora == idcTransportadora)
                .Include(r => r.FaixasCep)
                .ToListAsync();
        }

        public async Task<Rota> AdicionarRota(Rota rota)
        {
            _context.Rotas.Add(rota);
            await _context.SaveChangesAsync();
            return rota;
        }
        public async Task AdicionarFaixas(List<AssociarRota> faixas)
        {
            _context.FaixasCep.AddRange(faixas);
            await _context.SaveChangesAsync();
        }

        public async Task AtualizarRota() => await _context.SaveChangesAsync();

        public async Task<Rota?> ObterRotaPorId(int idcRota) => await _context.Rotas.FirstOrDefaultAsync(m => m.IdcRota == idcRota);
        public async Task<List<AssociarRota>> ObterFaixaPorId(int idcRota)
        {
            return await _context.FaixasCep
                                 .Where(m => m.IdcRota == idcRota)
                                 .ToListAsync();
        }
        public async Task SalvarRota() => await _context.SaveChangesAsync();
        public async Task RemoverFaixas(List<AssociarRota> faixasAntigas) => _context.FaixasCep.RemoveRange(faixasAntigas);
        public async Task RemoverRota(Rota rota) => _context.Rotas.Remove(rota);

    }
}
