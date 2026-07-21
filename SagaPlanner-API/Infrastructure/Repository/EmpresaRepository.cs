using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SagaPlanner_API.Domain.Entities;
using SagaPlanner_API.Domain.Exceptions;
using SagaPlanner_API.Infrastructure.Data;

namespace SagaPlanner_API.Infrastructure.Repository
{
    public class EmpresaRepository
    {
        private readonly AppDbContext _context;

        public EmpresaRepository(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IEnumerable<Empresa>> ObterEmpresa()
        {
            return await _context.Empresas
                .ToListAsync();
        }

        [HttpGet]
        public async Task<Empresa> ObterEmpresaPorId(int idcEmpresa)
        {
            var empresa = await _context.Empresas
                .FirstOrDefaultAsync(x => x.IdcEmpresa == idcEmpresa);
            if (empresa == null)
            {
                throw new NotFoundException("Empresa com idc não encontrada");
            }
            return empresa;
        }

        public async Task SalvarAlteracoes()
        {
            await _context.SaveChangesAsync();
        }
    }
}

