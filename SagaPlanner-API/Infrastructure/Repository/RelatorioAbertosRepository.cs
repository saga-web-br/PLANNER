using System.Data;
using Dapper;
using Microsoft.EntityFrameworkCore;
using SagaPlanner_API.Application.DTOs.Agendamento;
using SagaPlanner_API.Infrastructure.Data;

namespace SagaPlanner_API.Infrastructure.Repository
{
    public class RelatorioAbertosRepository
    {
        private readonly AppDbContext _context;

        public RelatorioAbertosRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<RelatorioAbertosDTO>> ListarAsync(
            long idcSite,
            DateTime? data,               // filtra por data (somente dia)
            int? idTransportadora,
            int? idMotorista,
            long? idVeiculo)
        {
            const string sql = @"
                SELECT 
                   AGD.CODAGD, 
                   AGD.DATAGD, 
                   TO_CHAR(AGD.DATAGD, 'HH24:MI') HORARIO,
                   (SELECT OPE.NOMTIPOPE FROM SAG_CADTIPOPE OPE WHERE OPE.IDCTIPOPE = AGD.IDCTIPOPE) AS NOMTIPOPE,
                   (SELECT TRP.CODPSS || ' - ' || TRP.NOMPSS FROM SAG_CADPSS TRP WHERE TRP.IDCPSS = AGD.IDCPSSTRP) AS NOMTRP,
                   (SELECT RTA.NOMRTA FROM SAG_CADRTA RTA WHERE RTA.IDCRTA = AGD.IDCRTA) AS NOMRTA,
                   (SELECT MOT.NOMMOT || ' ( ' || NVL(MOT.NUMCEL1, MOT.NUMCEL2) || ' )'
                      FROM SAG_CADMOT MOT WHERE MOT.IDCMOT = AGD.IDCMOT) AS NOMMOT,
                   (SELECT VEC.CODPLAVEC FROM SAG_CADVEC VEC WHERE VEC.IDCVEC = AGD.IDCVEC) AS PLAVEC,   
                   (SELECT SIT.DSCSITAGD FROM AGD_CADSITAGD SIT WHERE SIT.IDCSITAGD = AGD.IDCSITAGD) AS NOMSITAGD,
                   AGD.OBS, AGD.DATCHEGADA, AGD.DATINIATD,
                   ORD.IDCLOTWMS, ORD.NROORD, ORD.NUMAGP, ORD.QTDORD_CARGA, ORD.NROVOL_CARGA, ORD.PESO_CARGA, ORD.VALOR_CARGA
                FROM AGD_MOVAGDCRG AGD
                LEFT JOIN (
                   SELECT ORD.IDCAGDCRG , ORD.IDCLOTWMS, ORD.NROORD, ORD.NUMAGP, ORD.NROVOL_CARGA, ORD.PESO_CARGA, ORD.QTDORD_CARGA, ORD.VALOR_CARGA
                   FROM SAG_MOVORDCRG ORD
                ) ORD ON ORD.IDCAGDCRG = AGD.IDCAGDCRG
                WHERE AGD.IDCSTE = :PIDCSTE
                  AND AGD.IDCSITAGD NOT IN (3, 6)
                  AND (:PDATAGD IS NULL OR TRUNC(AGD.DATAGD) = :PDATAGD)
                  AND (:PIDCTRP IS NULL OR AGD.IDCPSSTRP = :PIDCTRP)
                  AND (:PIDCMOT IS NULL OR AGD.IDCMOT = :PIDCMOT)
                  AND (:PIDCVEC IS NULL OR AGD.IDCVEC = :PIDCVEC)
                ORDER BY AGD.DATAGD, NOMTIPOPE, NOMTRP, NOMRTA";

            using var conn = _context.Database.GetDbConnection();
            if (conn.State != ConnectionState.Open) await conn.OpenAsync();

            var parametros = new DynamicParameters();
            parametros.Add(":PIDCSTE", idcSite, DbType.Int64);
            parametros.Add(":PDATAGD", data?.Date, DbType.Date);
            parametros.Add(":PIDCTRP", idTransportadora, DbType.Int32);
            parametros.Add(":PIDCMOT", idMotorista, DbType.Int32);
            parametros.Add(":PIDCVEC", idVeiculo, DbType.Int64);

            var rows = await conn.QueryAsync<RelatorioAbertosDTO>(sql, parametros);
            return rows;
        }
    }
}
