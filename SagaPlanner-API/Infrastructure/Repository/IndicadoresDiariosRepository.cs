using System.Data;
using Dapper;
using Microsoft.EntityFrameworkCore;
using SagaPlanner_API.Application.DTOs.Agendamento;
using SagaPlanner_API.Infrastructure.Data;
// Opcional (recomendado para Oracle): habilitar BindByName
// using Oracle.ManagedDataAccess.Client;

namespace SagaPlanner_API.Infrastructure.Repository
{
    public class IndicadoresDiariosRepository
    {
        private readonly AppDbContext _context;

        public IndicadoresDiariosRepository(AppDbContext context)
        {
            _context = context;
        }

        /// <summary>
        /// Lista indicadores diários por dia e tipo de operação.
        /// </summary>
        /// <param name="idcSite">Site obrigatório</param>
        /// <param name="dataIni">Data inicial (inclusiva)</param>
        /// <param name="dataFim">Data final (inclusiva)</param>
        /// <param name="idTipoOperacao">Filtrar por tipo (nullable)</param>
        /// <param name="sitAgdFim6">Código do status "pendente" (ex.: 6)</param>
        /// <param name="sitAgdCnf1">Código do status "confirmado" a excluir (ex.: 1)</param>
        /// <param name="sitAgdCan3">Código do status "cancelado" a excluir (ex.: 3)</param>
        public async Task<IEnumerable<IndicadoresDiariosDTO>> ListarAsync(
            long idcSite,
            DateTime dataIni,
            DateTime dataFim,
            int? idTipoOperacao,
            int sitAgdFim6,
            int sitAgdCnf1,
            int sitAgdCan3)
        {
            const string sql = @"
                SELECT
                  DAD.DATA_AGD              AS DATAGD,
                  (SELECT OPE.NOMTIPOPE FROM SAG_CADTIPOPE OPE WHERE OPE.IDCTIPOPE = DAD.IDCTIPOPE) AS NOMTIPOPE,
                  COUNT(1)                  AS QTDAGD,
                  SUM(DAD.BOLAGDPND)        AS QTDAGD_PND,
                  COUNT(DISTINCT DAD.IDCPSSTRP) AS QTDTRP,
                  COUNT(DISTINCT DAD.IDCRTA)    AS QTDRTA,
                  COUNT(DISTINCT DAD.IDCVEC)    AS QTDVEC,
                  TRUNC(AVG(DAD.TEMPO_ESP_MIN),2) AS TEMPO_MED_ESP,
                  TRUNC(AVG(DAD.TEMPO_OPE_MIN),2) AS TEMPO_MED_OPE,
                  TRUNC(AVG(DAD.TEMPO_TOT_MIN),2) AS TEMPO_MED_TOT
                FROM (
                   SELECT 
                      TRUNC(NVL(NVL(AGD.DATAGD, AGD.DATCHEGADA), AGD.DATSAIDA)) AS DATA_AGD,
                      AGD.IDCTIPOPE,
                      AGD.IDCPSSTRP,
                      AGD.IDCRTA,
                      AGD.IDCVEC,
                      (AGD.DATINIATD - AGD.DATCHEGADA) * 1440 AS TEMPO_ESP_MIN,
                      (AGD.DATSAIDA   - AGD.DATINIATD) * 1440 AS TEMPO_OPE_MIN,
                      (AGD.DATSAIDA   - AGD.DATCHEGADA) * 1440 AS TEMPO_TOT_MIN,
                      CASE WHEN AGD.IDCSITAGD = :PSITAGDAGDFIM6 THEN 1 ELSE 0 END AS BOLAGDPND
                   FROM AGD_MOVAGDCRG AGD
                   WHERE AGD.IDCSTE = :PIDCSTE
                     AND AGD.IDCSITAGD NOT IN (:PSITAGDAGDCNF1, :PSITAGDCAN3)
                     AND (:PIDCTIPOPE IS NULL OR AGD.IDCTIPOPE = :PIDCTIPOPE)
                     AND (
                           (AGD.DATAGD     BETWEEN TRUNC(:PDATINI) AND TRUNC(:PDATFIM) + 1) OR
                           (AGD.DATCHEGADA BETWEEN TRUNC(:PDATINI) AND TRUNC(:PDATFIM) + 1) OR
                           (AGD.DATSAIDA   BETWEEN TRUNC(:PDATINI) AND TRUNC(:PDATFIM) + 1)
                         )
                ) DAD
                GROUP BY DAD.DATA_AGD, DAD.IDCTIPOPE
                ORDER BY DATAGD, NOMTIPOPE";

            using var conn = _context.Database.GetDbConnection();

            // Opcional (recomendado no Oracle para evitar bind por posição):
            // if (conn is OracleConnection oc) oc.BindByName = true;

            if (conn.State != ConnectionState.Open) await conn.OpenAsync();

            var p = new DynamicParameters();
            p.Add(":PIDCSTE", idcSite, DbType.Int64);
            p.Add(":PSITAGDAGDFIM6", sitAgdFim6, DbType.Int32);
            p.Add(":PSITAGDAGDCNF1", sitAgdCnf1, DbType.Int32);
            p.Add(":PSITAGDCAN3", sitAgdCan3, DbType.Int32);
            p.Add(":PIDCTIPOPE", idTipoOperacao, DbType.Int32); // null = não filtra
            p.Add(":PDATINI", dataIni.Date, DbType.Date);
            p.Add(":PDATFIM", dataFim.Date, DbType.Date);

            var rows = await conn.QueryAsync<IndicadoresDiariosDTO>(sql, p);
            return rows;
        }
    }
}
