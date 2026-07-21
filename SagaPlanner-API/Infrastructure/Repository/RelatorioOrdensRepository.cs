using System.Data;
using Dapper;
using Microsoft.EntityFrameworkCore;
using SagaPlanner_API.Infrastructure.Data;
using SagaPlanner_API.Models.DTOs.Relatorios;
namespace SagaPlanner_API.Repository
{
    public class RelatorioOrdensRepository
    {
        private readonly AppDbContext _context;

        public RelatorioOrdensRepository(AppDbContext context)
        {
            _context = context;
        }
        public async Task<IEnumerable<RelatorioOrdensDTO>> ListarPendentesAsync(
            long idcSite,
            int sitPendenteCodigo,
            int? idTipoOperacao
        )
        {
            const string sql = @"
                SELECT 
                    ORD.DATORD                                      AS Data,
                    (SELECT OPE.NOMTIPOPE 
                       FROM SAG_CADTIPOPE OPE 
                      WHERE OPE.IDCTIPOPE = ORD.IDCTIPOPE)          AS TipoOperacao,
                    (SELECT RTA.CODRTA 
                       FROM SAG_CADRTA RTA 
                      WHERE RTA.IDCRTA = ORD.IDCRTA)                AS Rota,
                    ORD.NROORD                                      AS NumeroOrdem,
                    ORD.IDCLOTWMS                                   AS LoteWms,
                    (SELECT PRP.CODPSS || ' - ' || PRP.NOMPSS 
                       FROM SAG_CADPSS PRP 
                      WHERE PRP.IDCPSS = ORD.IDCPSSPRP)             AS Proprietario,
                    (SELECT TRP.CODPSS || ' - ' || TRP.NOMPSS 
                       FROM SAG_CADPSS TRP 
                      WHERE TRP.IDCPSS = ORD.IDCPSSTRP)             AS Transportadora,
                    ORD.OBS                                         AS Observacao,
                    ORD.NUMAGP                                      AS NumeroAgrupamento,
                    ORD.QTDORD_CARGA                                AS QuantidadeOrdemCarga,
                    ORD.PESO_CARGA                                  AS PesoCarga,
                    ORD.NROVOL_CARGA                                AS NumeroVolumeCarga,
                    ORD.VALOR_CARGA                                 AS ValorCarga,
                    (SELECT LOC.NOMLOC 
                       FROM WMS_CADLOC LOC 
                      WHERE LOC.IDCLOC = ORD.IDCLOCPRV)             AS LocalPrevisto,
                    (SELECT STS.NOMSTATUS 
                       FROM SAG_CADSTATUS STS 
                      WHERE STS.IDCSTATUS = ORD.STATUS)             AS SituacaoCarga,
                    ORD.LSTCEP                                      AS Ceps
                FROM SAG_MOVORDCRG ORD
                WHERE ORD.IDCSTE = :PIDCSTE
                  AND ORD.IDCAGDCRG IS NULL
                  AND ORD.STATUS = :SITPENDENTE1
                  AND (:PIDCTIPOPE IS NULL OR ORD.IDCTIPOPE = :PIDCTIPOPE)
                ORDER BY ORD.DATORD, ORD.IDCTIPOPE";

            using var conn = _context.Database.GetDbConnection();
            if (conn.State != ConnectionState.Open) await conn.OpenAsync();

            var p = new DynamicParameters();
            p.Add(":PIDCSTE", idcSite, DbType.Int64);
            p.Add(":SITPENDENTE1", sitPendenteCodigo, DbType.Int32);
            p.Add(":PIDCTIPOPE", idTipoOperacao, DbType.Int32);

            var rows = await conn.QueryAsync<RelatorioOrdensDTO>(sql, p);
            return rows;
        }
    }
}