using Microsoft.EntityFrameworkCore;
using SagaPlanner_API.Application.DTOs.Motorista;
using SagaPlanner_API.Domain.Entities;
using SagaPlanner_API.Infrastructure.Data;

namespace SagaPlanner_API.Infrastructure.Repository
{
    public class MotoristaRepository
    {
        private readonly AppDbContext _context;

        public MotoristaRepository(AppDbContext context)
        {
            _context = context;
        }

        // GET
        public async Task<IEnumerable<MotoristaResponseDTO>> ObterTodosPorTransportadora(long idcTransportadora)
        {
            return await (
                         from m in _context.Motoristas
                         join tr in _context.Transportadoras
                         on m.IdcTransportadora equals tr.IdcTransportadora into trJoin
                         from tr in trJoin.DefaultIfEmpty() // left join
                         where m.IdcTransportadora == idcTransportadora
                         select new MotoristaResponseDTO
                         {
                             IdcMotorista = m.IdcMotorista,
                             NomeMotorista = m.NomeMotorista,
                             CPF = m.CPF,
                             DataCriacao = m.DataCriacao,
                             NumeroCelular1 = m.NumeroCelular1,
                             NumeroCelular2 = m.NumeroCelular2,
                             Email = m.Email,
                             CarteiraHabilitacao = m.CarteiraHabilitacao,
                             Observacao = m.Observacao,
                             DescricaoCarteiraHabilitacao = m.DescricaoCarteiraHabilitacao,
                             DataValidade = m.DataValidade.Value,
                             IsAtividade = m.IsAtividade,
                             CodigoAtivo = m.CodigoAtivo,
                             NomeTransportadora = tr != null ? tr.NomeTransportadora : null,
                             IdcTransportadora = tr != null ? tr.IdcTransportadora : null
                         }
                     ).ToListAsync();
        }

        public async Task<IEnumerable<MotoristaResponseDTO>> ObterTodasTransportadorasPorEmpresa(long idcEmpresa)
        {
            return await (
               from m in _context.Motoristas
               join tr in _context.Transportadoras on m.IdcTransportadora equals tr.IdcTransportadora into trJoin
               from tr in trJoin.DefaultIfEmpty()
               where tr.IdcEmpresa == idcEmpresa
               select new MotoristaResponseDTO
               {
                   IdcMotorista = m.IdcMotorista,
                   NomeMotorista = m.NomeMotorista,
                   CPF = m.CPF,
                   DataCriacao = m.DataCriacao,
                   NumeroCelular1 = m.NumeroCelular1,
                   NumeroCelular2 = m.NumeroCelular2,
                   Email = m.Email,
                   CarteiraHabilitacao = m.CarteiraHabilitacao,
                   Observacao = m.Observacao,
                   DescricaoCarteiraHabilitacao = m.DescricaoCarteiraHabilitacao,
                   DataValidade = m.DataValidade,
                   IsAtividade = m.IsAtividade,
                   CodigoAtivo = m.CodigoAtivo,
                   NomeTransportadora = tr.NomeTransportadora,
                   IdcTransportadora = tr != null ? tr.IdcTransportadora : null
               }
           ).ToListAsync();
        }

        public async Task<IEnumerable<Motorista>> ObterPorTransportadoraAtivo(long idcTransportadora)
        {
            return await _context.Motoristas
                .Where(m => m.IdcTransportadora == idcTransportadora && m.CodigoAtivo == 1)
                .AsNoTracking()
                .ToListAsync();

        }

        public async Task<IEnumerable<Empresa>> ObterEmpresa(long idcEmpresa)
        {
            return await _context.Empresas
                .Where(m => m.IdcEmpresa == idcEmpresa)
                .AsNoTracking()
                .ToListAsync();

        }

        public async Task<Motorista?> ObterPorId(int? idcMotorista)
        {
            return await _context.Motoristas
                .AsNoTracking()
                .FirstOrDefaultAsync(m => m.IdcMotorista == idcMotorista);
        }


        public async Task<Motorista?> ObterPorIdInterno(long idcMotorista)
        {
            return await _context.Motoristas
                .FirstOrDefaultAsync(m => m.IdcMotorista == idcMotorista);
        }

        public async Task<Motorista?> ObterPorCNH(long idcTransportadora, string cnh)
        {
            return await _context.Motoristas
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.CarteiraHabilitacao == cnh && x.IdcTransportadora == idcTransportadora);
        }

        // POST
        public async Task<Motorista> CadastrarMotorista(Motorista motorista)
        {
            _context.Motoristas.Add(motorista);
            await _context.SaveChangesAsync();
            return motorista;
        }

        public async Task<List<Motorista>> CadastrarMotoristasImportacao(List<Motorista> motoristas)
        {
            _context.Motoristas.AddRange(motoristas);
            await _context.SaveChangesAsync();
            return motoristas;
        }

        public async Task DeletarMotorista(Motorista motorista)
        {
            _context.Motoristas.Remove(motorista);
            await _context.SaveChangesAsync();
        }

        public async Task SalvarMotorista()
        {
            await _context.SaveChangesAsync();
        }
    }
}
