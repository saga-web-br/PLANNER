using System.Data;
using Dapper;
using Microsoft.EntityFrameworkCore;
using SagaPlanner_API.Application.DTOs.Local;
using SagaPlanner_API.Domain.Entities;
using SagaPlanner_API.Domain.Exceptions;
using SagaPlanner_API.Infrastructure.Data;

namespace SagaPlanner_API.Infrastructure.Repository
{
    public class LocalRepository
    {
        private readonly AppDbContext _context;
        private readonly IDbContextFactory<AppDbContext> _dbContextFactory;

        public LocalRepository(AppDbContext context, IDbContextFactory<AppDbContext> dbContextFactory)
        {
            _context = context;
            _dbContextFactory = dbContextFactory;
        }

        // GETs Local
        public async Task<IEnumerable<LocalResponseDTO>> ObterTodos(long idcSite)
        {
            var locais = await _context.Locais
                .Where(l => l.IdcSite == idcSite)
                .ToListAsync();

            var response = new List<LocalResponseDTO>();
            foreach (var local in locais)
            {
                response.Add(await MapToLocalResponseDTO(local));
            }

            return response;
        }

        public async Task<LocalResponseDTO?> ObterPorId(long idcLocal)
        {
            var local = await _context.Locais
                .AsNoTracking()
                .FirstOrDefaultAsync(l => l.IdcLocal == idcLocal);

            if (local == null)
            {
                return null;
            }

            return await MapToLocalResponseDTO(local);
        }

        public async Task<IEnumerable<LocalResponseDTO>> ObterLocaisPorTipoOperacao(long idcSite, List<int> idcsTipoOperacao)
        {
            var locais = await _context.Locais
                .Where(l => l.IdcSite == idcSite)
                .Join(_context.TiposLocais.Where(t => idcsTipoOperacao.Contains(t.IdcTipoOperacao)),
                      local => local.IdcTipoLocal,
                      tipoLocal => tipoLocal.IdcTipoLocal,
                      (local, tipoLocal) => local)
                .ToListAsync();
            var response = new List<LocalResponseDTO>();
            foreach (var local in locais)
            {
                response.Add(await MapToLocalResponseDTO(local));
            }
            return response;
        }

        public async Task<Local?> ObterInterno(int idcLocal)
        {
            return await _context.Locais.FirstOrDefaultAsync(x => x.IdcLocal == idcLocal);
        }

        public async Task<TipoLocal?> ObterTipoLocalPorId(int idcTipoLocal)
        {
            return await _context.TiposLocais.FirstOrDefaultAsync(x => x.IdcTipoLocal == idcTipoLocal);
        }

        public async Task<IEnumerable<TipoLocal>> ObterTiposLocal()
        {
            return await _context.TiposLocais.ToListAsync();
        }

        // POST Local
        public async Task<Local> CadastrarLocal(Local local)
        {
            var localExistente = await _context.Locais
                .FirstOrDefaultAsync(l => l.CodigoLocal == local.CodigoLocal && l.IdcSite == local.IdcSite);

            if (localExistente != null)
            {
                throw new ConflictException($"Já existe um local com o código '{local.CodigoLocal}' neste site.");
            }

            _context.Locais.Add(local);
            await _context.SaveChangesAsync();
            return local;
        }


        // PUT Local
        public async Task AtualizarLocal(Local local)
        {
            var localComMesmoCodigo = await _context.Locais
                .AsNoTracking()
                .FirstOrDefaultAsync(l => l.CodigoLocal == local.CodigoLocal && l.IdcSite == local.IdcSite && l.IdcLocal != local.IdcLocal);

            if (localComMesmoCodigo != null)
            {
                throw new ConflictException($"Já existe um local com o código '{local.CodigoLocal}' neste site.");
            }
            await _context.SaveChangesAsync();
        }

        // DELETE Local
        public async Task DeletarLocal(long idcLocal)
        {
            var local = await _context.Locais.FindAsync(idcLocal);

            if (local != null)
            {
                _context.Locais.Remove(local);
                await _context.SaveChangesAsync();
            }
        }

        // Mapeamento
        public async Task<LocalResponseDTO> MapToLocalResponseDTO(Local local)
        {
            using var threadContext = _dbContextFactory.CreateDbContext();

            var tipoLocal = await threadContext.TiposLocais
                .AsNoTracking()
                .FirstOrDefaultAsync(tp => tp.IdcTipoLocal == local.IdcTipoLocal);

            var quantidadeAtual = await threadContext.Agendamentos
                .CountAsync(a => a.IdcLocal.HasValue && a.IdcLocal.Value == local.IdcLocal);

            return new LocalResponseDTO
            {
                IdcLocal = local.IdcLocal,
                IdcSite = local.IdcSite,
                IdcTipoLocal = local.IdcTipoLocal,
                CodigoLocal = local.CodigoLocal,
                NomeLocal = local.NomeLocal,
                Latitude = local.Latitude,
                Longitude = local.Longitude,
                QuantidadeMaxVeiculo = local.QuantidadeMaxVeiculo,
                NroSequenciaEntrada = local.NroSequenciaEntrada,
                TipoLocal = tipoLocal?.NomeTipoLocal ?? "Desconhecido",
                QuantidadeAtualVeiculo = quantidadeAtual,
                Ocupado = quantidadeAtual >= local.QuantidadeMaxVeiculo,
                TipoOperacao = tipoLocal?.IdcTipoOperacao ?? 3
            };
        }


        public static implicit operator LocalRepository(SiteRepository v)
        {
            throw new NotImplementedException();
        }

        public async Task<IEnumerable<TipoLocalDisponiveis>> ObterLocaisComAgendamento(long idcSite)
        {

            string sql = @"
                    SELECT
                            (SELECT TIP.IDCTIPLOC
                              FROM WMS_CADTIPLOC TIP
                             WHERE TIP.IDCTIPLOC = AGD.IDCTIPLOC) AS IdcTipoLocal,
                           (SELECT TIP.NOMTIPLOC
                              FROM WMS_CADTIPLOC TIP
                             WHERE TIP.IDCTIPLOC = AGD.IDCTIPLOC) AS NomeTipoLocal,
                           AGD.QTDMAXVECLOC AS QuantidadeMaximaVeiculos,
                           (SELECT O1.NOMTIPOPE FROM SAG_CADTIPOPE O1 WHERE O1.IDCTIPOPE = 1)
                               || ' ( ' || AGD.QTDVEC_ENTRADA || ' ) ' ||
                           (SELECT O2.NOMTIPOPE FROM SAG_CADTIPOPE O2 WHERE O2.IDCTIPOPE = 2)
                               || ' ( ' || AGD.QTDVEC_SAIDA || ' ) ' AS QuantidadeOperacoes,
                            AGD.QTDVEC_ENTRADA + AGD.QTDVEC_SAIDA QuantidadeTotalVeiculos
                      FROM (
                            SELECT DAD.IDCTIPLOC,
                                   SUM(DAD.QTDMAXVEC)       QTDMAXVECLOC,
                                   SUM(DAD.QTDVEC_ENTRADA)  QTDVEC_ENTRADA,
                                   SUM(DAD.QTDVEC_SAIDA)    QTDVEC_SAIDA,
                                   TO_CHAR(MIN(DAD.DATCHEGADA), 'HH24:MI') MIN_DATCHEGADA
                              FROM (
                                    SELECT LOC.IDCTIPLOC,
                                           LOC.IDCLOC,
                                           LOC.QTDMAXVEC,
                                           COUNT(DISTINCT AGD.IDCVEC_ENTRADA) QTDVEC_ENTRADA,
                                           COUNT(DISTINCT AGD.IDCVEC_SAIDA)   QTDVEC_SAIDA,
                                           MIN(AGD.DATCHEGADA)                DATCHEGADA
                                      FROM WMS_CADLOC LOC
                                      LEFT JOIN (
                                            SELECT AGD.IDCLOC,
                                                   CASE WHEN AGD.IDCTIPOPE = 1 THEN NVL(AGD.IDCVEC, AGD.IDCAGDCRG) END IDCVEC_ENTRADA,
                                                   CASE WHEN AGD.IDCTIPOPE = 2 THEN NVL(AGD.IDCVEC, AGD.IDCAGDCRG) END IDCVEC_SAIDA,
                                                   AGD.DATCHEGADA
                                              FROM AGD_MOVAGDCRG AGD
                                             WHERE AGD.IDCSITAGD IN (:SITAGDCNF2, :SITAGDAGUARDA4, :SITAGDEMATD5)
                                           ) AGD ON AGD.IDCLOC = LOC.IDCLOC
                                     WHERE LOC.IDCSTE = :PIDCSTE
                                     GROUP BY LOC.IDCTIPLOC, LOC.IDCLOC, LOC.QTDMAXVEC
                                   ) DAD
                             GROUP BY DAD.IDCTIPLOC
                           ) AGD
                     ORDER BY NomeTipoLocal
                        ";

            using var conn = _context.Database.GetDbConnection();
            if (conn.State != ConnectionState.Open) await conn.OpenAsync();

            var p = new DynamicParameters();
            p.Add(":PIDCSTE", idcSite, DbType.Int64);
            p.Add(":SITAGDCNF2", 2, DbType.Int32);
            p.Add(":SITAGDAGUARDA4", 4, DbType.Int32);
            p.Add(":SITAGDEMATD5", 5, DbType.Int32);

            var rows = await conn.QueryAsync<TipoLocalDisponiveis>(sql, p);
            return rows;
        }

        public async Task<List<LocalResponseDTO>> ObterLocaisPorIdTipo(int idcTipoLocal, int idcSite)
        {
            var locais = await _context.Locais
                .Where(x => x.IdcTipoLocal == idcTipoLocal && x.IdcSite == idcSite)
                .ToListAsync();

            var response = new List<LocalResponseDTO>();
            foreach (var local in locais)
            {
                response.Add(await MapToLocalResponseDTO(local));
            }

            return response;
        }

        public async Task<List<TipoLocal>> ObterTodosTiposLocais(int idcEmpresa)
        {
            return await _context.TiposLocais.ToListAsync();
        }


    }


}
