using Microsoft.EntityFrameworkCore;
using SagaPlanner_API.Application.DTOs.Fluxo_Operacao;
using SagaPlanner_API.Domain.Entities;
using SagaPlanner_API.Infrastructure.Data;

namespace SagaPlanner_API.Infrastructure.Repositories
{
    public class FluxoOperacaoRepository
    {
        private readonly AppDbContext _context;

        public FluxoOperacaoRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<FluxoOperacao>> ObterTodos(int idEmpresa)
        {
            return await _context.FluxoOperacaos
                .Include(f => f.Servicos)
                    .ThenInclude(s => s.TipoLocal)
                .AsNoTracking()
                .Where(f => f.IdcEmpresa == idEmpresa)
                .ToListAsync();
        }

        public async Task<FluxoOperacao?> ObterPorIdComServicos(int idcFluxoOperacao)
        {
            return await _context.FluxoOperacaos
                .Include(f => f.Servicos)
                    .ThenInclude(s => s.TipoLocal)
                .AsNoTracking()
                .FirstOrDefaultAsync(f => f.IdcFluxoOperacao == idcFluxoOperacao);
        }

        public async Task<FluxoOperacao?> ObterPorIdComServicosTracked(int idcFluxoOperacao)
        {
            return await _context.FluxoOperacaos
                .Include(f => f.Servicos)
                    .ThenInclude(s => s.TipoLocal)
                .FirstOrDefaultAsync(f => f.IdcFluxoOperacao == idcFluxoOperacao);
        }

        public async Task<FluxoOperacao> AdicionarAsync(FluxoOperacao fluxo)
        {
            _context.FluxoOperacaos.Add(fluxo);
            await _context.SaveChangesAsync();
            return fluxo;
        }

        public async Task RemoverServicosAsync(IEnumerable<ServicosFluxoOperacao> servicos)
        {
            _context.ServicosFluxoOperacaos.RemoveRange(servicos);
            await _context.SaveChangesAsync();
        }

        public async Task RemoverFluxoAsync(FluxoOperacao fluxo)
        {
            _context.FluxoOperacaos.Remove(fluxo);
            await _context.SaveChangesAsync();
        }

        public async Task SalvarAlteracoes()
        {
            await _context.SaveChangesAsync();
        }


    }
}
