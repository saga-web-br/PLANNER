using Microsoft.EntityFrameworkCore;
using SagaPlanner_API.Domain.Entities;
using SagaPlanner_API.Infrastructure.Data;

namespace SagaPlanner_API.Infrastructure.Repository
{
    public class TransportadoraRepository
    {
        private readonly AppDbContext _context;

        public TransportadoraRepository(AppDbContext context)
        {
            _context = context;
        }

        // GET
        public async Task<IEnumerable<Transportadora>> ObterTodosPorEmpresa(long idcEmpresa)
        {
            return await _context.Transportadoras
                .Where(m => m.IdcEmpresa == idcEmpresa && m.CodigoDst == 1)
                .AsNoTracking()
                .ToListAsync();
        }

        public async Task<Transportadora?> ObterPorId(long idcTransportadora)
        {
            return await _context.Transportadoras
                .AsNoTracking()
                .FirstOrDefaultAsync(m => m.IdcTransportadora == idcTransportadora);
        }

        public async Task<List<Transportadora>> ObterPorCodigosTransportadora(List<string> codigosTransportadoras)
        {
            if (codigosTransportadoras == null || !codigosTransportadoras.Any())
                return new List<Transportadora>();

            return await _context.Transportadoras
                .AsNoTracking()
                .Where(t => codigosTransportadoras.Contains(t.CodigoProprietario))
                .ToListAsync();
        }


        public async Task<Transportadora?> ObterPorIdInterno(long idcTransportadora)
        {
            return await _context.Transportadoras
                .FirstOrDefaultAsync(m => m.IdcTransportadora == idcTransportadora);
        }

        public async Task<string?> ObterNomeEmpresa(long idcTransportadora)
        {
            var transportadora = await _context.Transportadoras
                .AsNoTracking()
                .FirstOrDefaultAsync(m => m.IdcTransportadora == idcTransportadora);

            if (transportadora == null) return null;

            var empresa = await _context.Empresas
                .AsNoTracking()
                .FirstOrDefaultAsync(e => e.IdcEmpresa == transportadora.IdcEmpresa);

            return empresa?.NomeEmpresa;
        }

        // POST
        public async Task<Transportadora> CadastrarTransportadora(Transportadora transportadora)
        {
            _context.Transportadoras.Add(transportadora);
            await _context.SaveChangesAsync();
            return transportadora;
        }

        public async Task SalvarTransportadora()
        {
            await _context.SaveChangesAsync();
        }
        public async Task<string?> ObterNomePorId(long idcTransportadora)
        {
            var transportadora = await _context.Transportadoras
                .AsNoTracking()
                .FirstOrDefaultAsync(t => t.IdcTransportadora == idcTransportadora);

            return transportadora?.NomeTransportadora;
        }

        public async Task DeletarTransportadora(int id)
        {
            var transportadora = await ObterPorIdInterno(id);
            if (transportadora != null)
            {
                _context.Transportadoras.Remove(transportadora);
                await _context.SaveChangesAsync();
            }
        }

    }
}
