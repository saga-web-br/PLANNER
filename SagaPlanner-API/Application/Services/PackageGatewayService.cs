using Oracle.ManagedDataAccess.Client;
using Oracle.ManagedDataAccess.Types;
using System.Data;
using SagaPlanner_API.Application.DTOs.Agendamento.Responses;
using SagaPlanner_API.Application.DTOs.Fluxo_Operacao;

namespace SagaPlanner_API.Application.Services
{
    public class DadSvcRec
    {
        public int IdcTipLoc { get; set; }
        public int NroSeqSvc { get; set; }
    }

    public class PackageGatewayService
    {
        private readonly string? _connectionString;

        public PackageGatewayService(IConfiguration configuration)
        {
            var dataSource = configuration["Database:DataSource"];
            var username = configuration["Database:Username"];
            var password = configuration["Database:Password"];
            _connectionString = $"User Id={username};Password={password};Data Source={dataSource}";
        }

        /// <summary>
        /// Function GET_FLXLOCSVC
        /// </summary>
        /// <param name="idcMovAgd">ID do movimento de agendamento</param>
        /// <returns>Uma string com o fluxo de operação do agendamento</returns>
        public async Task<string> GetFlxLocSvcAsync(int idcMovAgd)
        {
            using var connection = new OracleConnection(_connectionString);
            using var command = new OracleCommand($"BEGIN :return_value := SAGAYARDDEV.AGD_PROCAGD.GET_FLXLOCSVC({idcMovAgd}); END;", connection);

            var returnParameter = command.Parameters.Add("return_value", OracleDbType.Varchar2, 1200, null, ParameterDirection.ReturnValue);

            await connection.OpenAsync();
            await command.ExecuteNonQueryAsync();

            if (returnParameter.Value == DBNull.Value)
                return string.Empty;

            OracleString oracleStringValue = (OracleString)returnParameter.Value;
            return oracleStringValue.IsNull ? string.Empty : oracleStringValue.Value;
        }

        /// <summary>
        /// Function GET_FLXLOCSVCPND
        /// </summary>
        /// <param name="idcMovAgd">ID do movimento de agendamento</param>
        /// <returns>Uma string com o fluxo de operação do agendamento</returns>
        public async Task<string> GetFlxLocSvcPndAsync(int idcMovAgd)
        {
            using var connection = new OracleConnection(_connectionString);
            using var command = new OracleCommand($"BEGIN :return_value := SAGAYARDDEV.AGD_PROCAGD.GET_FLXLOCSVC_PND({idcMovAgd}); END;", connection);

            var returnParameter = command.Parameters.Add("return_value", OracleDbType.Varchar2, 1200, null, ParameterDirection.ReturnValue);

            await connection.OpenAsync();
            await command.ExecuteNonQueryAsync();

            if (returnParameter.Value == DBNull.Value)
                return string.Empty;

            OracleString oracleStringValue = (OracleString)returnParameter.Value;
            return oracleStringValue.IsNull ? string.Empty : oracleStringValue.Value;
        }

        /// <summary>
        /// Function GET_IDCPROX_SVC
        /// </summary>
        /// <param name="idcMovAgd">ID do movimento de agendamento</param>
        /// <param name="idcFlxOpe">ID do fluxo de operação</param>
        /// <returns>ID do próximo serviço ou null se não tiver próximo serviço</returns>
        public async Task<int?> GetIdcProxSvcAsync(int idcMovAgd, int idcFlxOpe)
        {
            using var connection = new OracleConnection(_connectionString);
            using var command = new OracleCommand($"BEGIN :return_value := SAGAYARDDEV.AGD_PROCAGD.GET_IDCPROX_SVC({idcMovAgd}, {idcFlxOpe}); END;", connection);

            var returnParameter = command.Parameters.Add("return_value", OracleDbType.Int32, null, ParameterDirection.ReturnValue);

            await connection.OpenAsync();
            await command.ExecuteNonQueryAsync();

            if (returnParameter.Value == DBNull.Value)
                return null;

            OracleDecimal oracleDecimalValue = (OracleDecimal)returnParameter.Value;
            return oracleDecimalValue.ToInt32();
        }

        /// <summary>
        /// Busca o IDCCHKLST do próximo serviço
        /// </summary>
        /// <param name="idcMovAgd">ID do movimento de agendamento</param>
        /// <param name="idcFlxOpe">ID do fluxo de operação</param>
        /// <returns>ID do checklist ou null se não encontrado</returns>
        public async Task<int?> GetIdcChkLstAsync(int idcMovAgd, int idcFlxOpe)
        {
            var query = $@"
                            SELECT RFL.IDCCHKLST
                            FROM SAG_RELFLXOPETIPLOC RFL
                            WHERE RFL.IDCFLXOPESVC = SAGAYARDDEV.AGD_PROCAGD.GET_IDCPROX_SVC({idcMovAgd}, {idcFlxOpe})";

            using var connection = new OracleConnection(_connectionString);
            using var command = new OracleCommand(query, connection);

            try
            {
                await connection.OpenAsync();
                using var reader = await command.ExecuteReaderAsync();

                if (await reader.ReadAsync())
                {
                    if (reader.IsDBNull("IDCCHKLST"))
                        return null;

                    var idcChecklist = reader.GetInt32("IDCCHKLST");

                    // Validação adicional para garantir que o ID é válido
                    if (idcChecklist <= 0)
                    {
                        Console.WriteLine($"Warning: GetIdcChkLstAsync retornou ID inválido: {idcChecklist} para agendamento {idcMovAgd}");
                        return null;
                    }

                    Console.WriteLine($"Debug: GetIdcChkLstAsync - Agendamento {idcMovAgd}, Fluxo {idcFlxOpe}, IDC Checklist encontrado: {idcChecklist}");
                    return idcChecklist;
                }

                Console.WriteLine($"Debug: GetIdcChkLstAsync - Nenhum checklist encontrado para agendamento {idcMovAgd}, fluxo {idcFlxOpe}");
                return null;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Erro: {ex.Message}");
                throw new Exception($"Erro ao executar GetIdcChkLstAsync: {ex.Message}", ex);
            }
        }

        /// <summary>
        /// Valida se um checklist existe na base de dados
        /// </summary>
        public async Task<bool> ValidarChecklistExiste(int idcChecklist)
        {
            var query = $"SELECT COUNT(1) FROM SAG_CADCHKLST WHERE IDCCHKLST = {idcChecklist}";

            using var connection = new OracleConnection(_connectionString);
            using var command = new OracleCommand(query, connection);

            try
            {
                await connection.OpenAsync();
                var result = await command.ExecuteScalarAsync();
                return Convert.ToInt32(result) > 0;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Erro ao validar checklist {idcChecklist}: {ex.Message}");
                return false;
            }
        }

        /// <summary>
        /// Executa a function GET_PROX_SVC do package AGD_PROCAGD
        /// </summary>
        /// <param name="idcMovAgd">ID do movimento de agendamento</param>
        /// <param name="idcFlxOpe">ID do fluxo de operação</param>
        /// <returns>Dados do próximo serviço ou null se não encontrado</returns>
        public async Task<DadSvcRec?> GetProxSvcAsync(int idcMovAgd, int idcFlxOpe)
        {
            using var connection = new OracleConnection(_connectionString);
            using var command = new OracleCommand($@"
                            SELECT RFL.NROSEQOPE, RFL.IDCTIPLOC
                            FROM SAG_RELFLXOPETIPLOC RFL
                            WHERE RFL.IDCFLXOPESVC = SAGAYARDDEV.AGD_PROCAGD.GET_IDCPROX_SVC({idcMovAgd}, {idcFlxOpe})", connection);

            await connection.OpenAsync();
            using var reader = await command.ExecuteReaderAsync();

            if (await reader.ReadAsync())
            {
                return new DadSvcRec
                {
                    NroSeqSvc = reader.GetInt32("NROSEQOPE"),
                    IdcTipLoc = reader.GetInt32("IDCTIPLOC")
                };
            }

            return null;
        }

        /// <summary>
        /// Function GET_SVCLIB_LOCAL
        /// </summary>
        /// <param name="idcMovAgd">ID do movimento de agendamento</param>
        /// <param name="idcTipLoc">ID do tipo de local</param>
        /// <returns>True se o local está liberado, False se não está</returns>
        public async Task<bool> GetSvcLibLocalAsync(int idcMovAgd, int idcTipLoc)
        {
            using var connection = new OracleConnection(_connectionString);
            using var command = new OracleCommand($"BEGIN :return_value := SAGAYARDDEV.AGD_PROCAGD.GET_SVCLIB_LOCAL({idcMovAgd}, {idcTipLoc}); END;", connection);

            var returnParameter = command.Parameters.Add("return_value", OracleDbType.Int32, null, ParameterDirection.ReturnValue);

            await connection.OpenAsync();
            await command.ExecuteNonQueryAsync();

            Console.WriteLine("return: ", returnParameter.Value);
            if (returnParameter.Value == DBNull.Value)
                return false;

            OracleDecimal oracleDecimalValue = (OracleDecimal)returnParameter.Value;
            return Convert.ToBoolean(oracleDecimalValue.ToInt32());
        }

        public class AgendamentoEmEsperaDTO
        {
            public long IdcAgendamento { get; set; }
            public long IdcSite { get; set; }
            public string? CodigoAgendamento { get; set; }
            public DateTime Data { get; set; }
            public DateTime? DataChegada { get; set; }
            public DateTime? DataInicioAtendimento { get; set; }

            public int? IdcMotorista { get; set; }
            public string? NomeMotorista { get; set; }
            public string? CpfMotorista { get; set; }

            public int? IdcVeiculo { get; set; }
            public string? PlacaVeiculo { get; set; }
            public string? NomeModeloVeiculo { get; set; }

            public long? IdcLocal { get; set; }
            public string? NomeLocal { get; set; }
            public int? IdcRota { get; set; }
            public string? CodigoRota { get; set; }
            public string? NomeRota { get; set; }
            public int? IdcFluxoOperacao { get; set; }
            public string? NomeFluxoOperacao { get; set; }

            public string? NomeTransportadora { get; set; }

            public bool LiberadoParaDoca { get; set; }
            public string? ServicosRealizados { get; set; }
            public string? ProximoLocal { get; set; }
        }

        /// <summary>
        /// Mapeia um registro do OracleDataReader para a estrutura aninhada de AgendamentoEmEsperaDTO.
        /// </summary>
        private static AgendamentoEmEsperaDTO MapReaderToAgendamento(OracleDataReader reader)
        {
            return new AgendamentoEmEsperaDTO
            {
                IdcAgendamento = Convert.ToInt64(reader["IDCAGDCRG"]),
                IdcSite = Convert.ToInt64(reader["IDCSTE"]),
                CodigoAgendamento = reader["CODAGD"]?.ToString(),
                Data = Convert.ToDateTime(reader["DATAGD"]),
                DataChegada = reader.IsDBNull("DATCHEGADA") ? null : Convert.ToDateTime(reader["DATCHEGADA"]),
                DataInicioAtendimento = reader.IsDBNull("DATINIATD") ? null : Convert.ToDateTime(reader["DATINIATD"]),
                IdcMotorista = reader.IsDBNull("IDCMOT") ? null : Convert.ToInt32(reader["IDCMOT"]),
                NomeMotorista = reader["NOMMOT"]?.ToString(),
                CpfMotorista = reader["DOCCPF"]?.ToString(),
                IdcVeiculo = reader.IsDBNull("IDCVEC") ? null : Convert.ToInt32(reader["IDCVEC"]),
                PlacaVeiculo = reader["CODPLAVEC"]?.ToString(),
                NomeModeloVeiculo = reader["NOMMDLVEC"]?.ToString(),
                IdcLocal = reader.IsDBNull("IDCLOC") ? null : Convert.ToInt64(reader["IDCLOC"]),
                NomeLocal = reader["NOMLOCAL"]?.ToString(),
                IdcRota = reader.IsDBNull("IDCRTA") ? null : Convert.ToInt32(reader["IDCRTA"]),
                CodigoRota = reader["CODRTA"]?.ToString(),
                NomeRota = reader["NOMRTA"]?.ToString(),
                IdcFluxoOperacao = reader.IsDBNull("IDCFLXOPE") ? null : Convert.ToInt32(reader["IDCFLXOPE"]),
                NomeFluxoOperacao = reader["FLUXOOPE"]?.ToString(),
                NomeTransportadora = reader["NOMTRP"]?.ToString(),
                LiberadoParaDoca = Convert.ToBoolean(Convert.ToInt32(reader["BOLVECLIB_DOCA"])),
                ServicosRealizados = reader["STRSERVICOS"]?.ToString(),
                ProximoLocal = reader["PROX_LOCAL"]?.ToString()
            };
        }

        /// <summary>
        /// Função para pegar os Agendamentos que estão em Espera e retorna informações do Fluxo de Operação.
        /// </summary>
        /// <param name="idcSite">ID do Site</param>
        /// <param name="pIdcTipOpe">ID do Tipo de Operação</param>
        /// <param name="pIdcTipLocBox1">Próximo Tipo de Local</param>
        /// <returns>Objeto de Agendamento mas modificado com informações do Fluxo de Operação</returns>
        public async Task<IEnumerable<AgendamentoEmEsperaDTO>> GetAgendamentosEmEsperaAsync(int idcSite, int pIdcTipOpe, int pIdcTipLocBox1)
        {
            Console.WriteLine($"Parâmetros: Site={idcSite},  TipoOpe={pIdcTipOpe}, TipoLocal={pIdcTipLocBox1}");

            var query = $@"
                SELECT
                    AGD.IDCAGDCRG, AGD.IDCSTE, AGD.CODAGD, AGD.DATAGD, AGD.DATCHEGADA, AGD.DATINIATD,
                    AGD.IDCMOT, MOT.NOMMOT, MOT.DOCCPF,
                    AGD.IDCVEC, VEC.CODPLAVEC,
                    AGD.IDCLOC, AGD.IDCRTA, AGD.IDCFLXOPE,
                    (SELECT TRP.NOMPSS FROM SAG_CADPSS TRP WHERE TRP.IDCPSS = AGD.IDCPSSTRP) AS NOMTRP,
                    (SELECT MDL.NOMMDLVEC FROM SAG_CADMDLVEC MDL WHERE MDL.IDCMDLVEC = VEC.IDCMDLVEC) AS NOMMDLVEC,
                    (SELECT LOC.NOMLOC FROM WMS_CADLOC LOC WHERE LOC.IDCLOC = AGD.IDCLOC) AS NOMLOCAL,
                    (SELECT RTA.CODRTA FROM SAG_CADRTA RTA WHERE RTA.IDCRTA = AGD.IDCRTA) AS CODRTA,
                    (SELECT RTA.NOMRTA FROM SAG_CADRTA RTA WHERE RTA.IDCRTA = AGD.IDCRTA) AS NOMRTA,
                    (SELECT FLX.NOMFLXOPE FROM SAG_CADFLXOPE FLX WHERE FLX.IDCFLXOPE = AGD.IDCFLXOPE) AS FLUXOOPE,
                    AGD_PROCAGD.GET_SVCLIB_LOCAL(AGD.IDCAGDCRG, {pIdcTipLocBox1}) AS BOLVECLIB_DOCA,
                    AGD_PROCAGD.GET_FLXLOCSVC_PND(AGD.IDCAGDCRG) AS STRSERVICOS,
                    (SELECT TIP.NOMTIPLOC FROM WMS_CADTIPLOC TIP
                        WHERE TIP.IDCTIPLOC = (SELECT RTL.IDCTIPLOC
                                            FROM SAG_RELFLXOPETIPLOC RTL
                                            WHERE RTL.IDCFLXOPESVC = AGD_PROCAGD.GET_IDCPROX_SVC(AGD.IDCAGDCRG, AGD.IDCFLXOPE))) AS PROX_LOCAL
                FROM
                    AGD_MOVAGDCRG AGD
                    LEFT JOIN SAG_CADMOT MOT ON MOT.IDCMOT = AGD.IDCMOT
                    LEFT JOIN SAG_CADVEC VEC ON VEC.IDCVEC = AGD.IDCVEC
                WHERE
                    AGD.IDCSITAGD = 4
                    AND AGD.IDCSTE = {idcSite}
                    AND AGD.IDCTIPOPE = {pIdcTipOpe}";

            var resultList = new List<AgendamentoEmEsperaDTO>();
            using var connection = new OracleConnection(_connectionString);
            using var command = new OracleCommand(query, connection);

            try
            {
                await connection.OpenAsync();
                using var reader = await command.ExecuteReaderAsync();

                while (await reader.ReadAsync())
                {
                    resultList.Add(MapReaderToAgendamento(reader));
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Erro: {ex.Message}");
                throw new Exception($"Erro ao executor GetAgendamentosEmEsperaAsync: {ex.Message}", ex);
            }

            return resultList;
        }

        /// <summary>
        /// Função para pegar os Agendamentos que estão aguardando serviço de um tipo específico de local
        /// </summary>
        /// <param name="idcSite">ID do Site</param>
        /// <param name="idcTipoLocal">ID do tipo de local para filtrar</param>
        /// <returns>Lista de agendamentos aguardando serviço para o tipo de local especificado</returns>
        public async Task<IEnumerable<AgendamentoEmEsperaDTO>> GetAgendamentosAguardandoServicoAsync(int idcSite, int idcTipoLocal)
        {
            var query = $@"
                SELECT
                    AGD.IDCAGDCRG, AGD.IDCSTE, AGD.CODAGD, AGD.DATAGD, AGD.DATCHEGADA, AGD.DATINIATD,
                    AGD.IDCMOT, MOT.NOMMOT, MOT.DOCCPF,
                    AGD.IDCVEC, VEC.CODPLAVEC,
                    AGD.IDCLOC, AGD.IDCRTA, AGD.IDCFLXOPE,
                    OPE.NOMTIPOPE,
                    (SELECT TRP.NOMPSS FROM SAG_CADPSS TRP WHERE TRP.IDCPSS = AGD.IDCPSSTRP) AS NOMTRP,
                    (SELECT MDL.NOMMDLVEC FROM SAG_CADMDLVEC MDL WHERE MDL.IDCMDLVEC = VEC.IDCMDLVEC) AS NOMMDLVEC,
                    (SELECT LOC.NOMLOC FROM WMS_CADLOC LOC WHERE LOC.IDCLOC = AGD.IDCLOC) AS NOMLOCAL,
                    (SELECT RTA.CODRTA FROM SAG_CADRTA RTA WHERE RTA.IDCRTA = AGD.IDCRTA) AS CODRTA,
                    (SELECT RTA.NOMRTA FROM SAG_CADRTA RTA WHERE RTA.IDCRTA = AGD.IDCRTA) AS NOMRTA,
                    (SELECT FLX.NOMFLXOPE FROM SAG_CADFLXOPE FLX WHERE FLX.IDCFLXOPE = AGD.IDCFLXOPE) AS FLUXOOPE,
                    SAGAYARDDEV.AGD_PROCAGD.GET_SVCLIB_LOCAL(AGD.IDCAGDCRG, {idcTipoLocal}) AS BOLVECLIB_DOCA,
                    SAGAYARDDEV.AGD_PROCAGD.GET_FLXLOCSVC_PND(AGD.IDCAGDCRG) AS STRSERVICOS,
                    (SELECT TIP.NOMTIPLOC FROM WMS_CADTIPLOC TIP
                        WHERE TIP.IDCTIPLOC = (SELECT RTL.IDCTIPLOC
                                            FROM SAG_RELFLXOPETIPLOC RTL
                                            WHERE RTL.IDCFLXOPESVC = SAGAYARDDEV.AGD_PROCAGD.GET_IDCPROX_SVC(AGD.IDCAGDCRG, AGD.IDCFLXOPE))) AS PROX_LOCAL
                FROM
                    AGD_MOVAGDCRG AGD
                    INNER JOIN SAG_CADTIPOPE OPE ON OPE.IDCTIPOPE = AGD.IDCTIPOPE
                    LEFT JOIN SAG_CADMOT MOT ON MOT.IDCMOT = AGD.IDCMOT
                    INNER JOIN SAG_CADVEC VEC ON VEC.IDCVEC = AGD.IDCVEC
                WHERE
                    AGD.IDCSTE = {idcSite}
                    AND AGD.IDCSITAGD = 4
                    AND SAGAYARDDEV.AGD_PROCAGD.GET_SVCLIB_LOCAL(AGD.IDCAGDCRG, {idcTipoLocal}) > 0
                ORDER BY AGD.DATCHEGADA";

            var resultList = new List<AgendamentoEmEsperaDTO>();
            using var connection = new OracleConnection(_connectionString);
            using var command = new OracleCommand(query, connection);

            try
            {
                await connection.OpenAsync();
                using var reader = await command.ExecuteReaderAsync();

                while (await reader.ReadAsync())
                {
                    resultList.Add(MapReaderToAgendamento(reader));
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Erro: {ex.Message}");
                throw new Exception($"Erro ao executar GetAgendamentosAguardandoServicoAsync: {ex.Message}", ex);
            }

            return resultList;
        }

        public class FluxoOperacaoDto
        {
            public long IdcAgdCrg { get; set; }
            public int NroSeqOpe { get; set; }
            public string? NomTipLocal { get; set; }
            public long? IdcMovAtvLoc { get; set; }
            public long? IdcLoc { get; set; }
            public string? NomeLocal { get; set; }
            public DateTime? DatHorIni { get; set; }
            public DateTime? DatHorFim { get; set; }
            public string? NomSitLocAtv { get; set; }
        }

        private static FluxoOperacaoDto MapReaderToFluxoOperacao(OracleDataReader reader)
        {
            return new FluxoOperacaoDto
            {
                IdcAgdCrg = Convert.ToInt64(reader["IDCAGDCRG"]),
                NroSeqOpe = Convert.ToInt32(reader["NROSEQOPE"]),
                NomTipLocal = reader["NOMTIP_LOCAL"]?.ToString(),
                IdcMovAtvLoc = reader.IsDBNull("IDCMOVATVLOC") ? null : Convert.ToInt64(reader["IDCMOVATVLOC"]),
                IdcLoc = reader.IsDBNull("IDCLOC") ? null : Convert.ToInt64(reader["IDCLOC"]),
                NomeLocal = reader["NOME_LOCAL"]?.ToString(),
                DatHorIni = reader.IsDBNull("DATHORINI") ? null : Convert.ToDateTime(reader["DATHORINI"]),
                DatHorFim = reader.IsDBNull("DATHORFIM") ? null : Convert.ToDateTime(reader["DATHORFIM"]),
                NomSitLocAtv = reader["NOMSITLOCATV"]?.ToString()
            };
        }

        public async Task<IEnumerable<FluxoOperacaoDto>> GetFluxoAgendamento(long idcAgendamento)
        {
            var query = $@"
                SELECT
                    AGD.IDCAGDCRG, RFL.NROSEQOPE,
                    (SELECT TIP.NOMTIPLOC FROM WMS_CADTIPLOC TIP WHERE TIP.IDCTIPLOC = RFL.IDCTIPLOC) AS NOMTIP_LOCAL,
                    SVC.IDCMOVAGD AS IDCMOVATVLOC,
                    SVC.IDCLOC,
                    SVC.NOMLOC AS NOME_LOCAL,
                    SVC.DATHORINI,
                    SVC.DATHORFIM,
                    SVC.NOMSITLOCATV
                FROM AGD_MOVAGDCRG AGD
                    INNER JOIN SAG_CADFLXOPE FLX ON FLX.IDCFLXOPE = AGD.IDCFLXOPE
                    INNER JOIN SAG_RELFLXOPETIPLOC RFL ON RFL.IDCFLXOPE = FLX.IDCFLXOPE
                    LEFT JOIN (
                        SELECT
                            ATV.IDCMOVAGD, LOC.IDCTIPLOC, ATV.NROSEQOPE,
                            LOC.IDCLOC, LOC.NOMLOC,
                            ATV.DATHORFIM, ATV.DATHORINI,
                            (SELECT SIT.NOMSITLOCATV FROM AGD_CADSITLOCATV SIT WHERE SIT.IDCSITLOCATV = ATV.IDCSITLOCATV) AS NOMSITLOCATV
                        FROM SAG_MOVLOCATV ATV
                        INNER JOIN WMS_CADLOC LOC ON LOC.IDCLOC = ATV.IDCLOC
                    ) SVC ON SVC.IDCMOVAGD = AGD.IDCAGDCRG
                        AND SVC.IDCTIPLOC = RFL.IDCTIPLOC
                        AND SVC.NROSEQOPE = RFL.NROSEQOPE
                WHERE AGD.IDCAGDCRG = {idcAgendamento}
                ORDER BY RFL.NROSEQOPE, SVC.DATHORINI";

            var resultList = new List<FluxoOperacaoDto>();
            using var connection = new OracleConnection(_connectionString);
            using var command = new OracleCommand(query, connection);

            try
            {
                await connection.OpenAsync();
                using var reader = await command.ExecuteReaderAsync();

                while (await reader.ReadAsync())
                {
                    resultList.Add(MapReaderToFluxoOperacao(reader));
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Erro: {ex.Message}");
                throw new Exception($"Erro ao executar GetFluxoAgendamento: {ex.Message}", ex);
            }

            return resultList;
        }

        /// <summary>
        /// Busca veículos aguardando um tipo específico de serviço com informações detalhadas sobre o fluxo
        /// </summary>
        public async Task<IEnumerable<VeiculoAguardandoServicoDTO>> GetVeiculosAguardandoServicoDetalhadoAsync(int idcSite, int idcTipoLocal)
        {
            var query = $@"
                SELECT
                    AGD.IDCAGDCRG, AGD.IDCSTE, AGD.CODAGD, AGD.DATAGD, AGD.DATCHEGADA, AGD.DATINIATD,
                    AGD.IDCMOT, MOT.NOMMOT, MOT.DOCCPF,
                    AGD.IDCVEC, VEC.CODPLAVEC,
                    AGD.IDCLOC, AGD.IDCRTA, AGD.IDCFLXOPE, AGD.IDCSITAGD,
                    LOC.NOMLOC AS NOMLOCAL_ATUAL,
                    TIP_ATUAL.NOMTIPLOC AS NOMTIPLOC_ATUAL,
                    OPE.NOMTIPOPE,
                    (SELECT TRP.NOMPSS FROM SAG_CADPSS TRP WHERE TRP.IDCPSS = AGD.IDCPSSTRP) AS NOMTRP,
                    (SELECT MDL.NOMMDLVEC FROM SAG_CADMDLVEC MDL WHERE MDL.IDCMDLVEC = VEC.IDCMDLVEC) AS NOMMDLVEC,
                    (SELECT RTA.CODRTA FROM SAG_CADRTA RTA WHERE RTA.IDCRTA = AGD.IDCRTA) AS CODRTA,
                    (SELECT RTA.NOMRTA FROM SAG_CADRTA RTA WHERE RTA.IDCRTA = AGD.IDCRTA) AS NOMRTA,
                    (SELECT FLX.NOMFLXOPE FROM SAG_CADFLXOPE FLX WHERE FLX.IDCFLXOPE = AGD.IDCFLXOPE) AS FLUXOOPE,
                    SAGAYARDDEV.AGD_PROCAGD.GET_SVCLIB_LOCAL(AGD.IDCAGDCRG, {idcTipoLocal}) AS BOLVECLIB_SERVICO,
                    SAGAYARDDEV.AGD_PROCAGD.GET_FLXLOCSVC_PND(AGD.IDCAGDCRG) AS STRSERVICOS,
                    SAGAYARDDEV.AGD_PROCAGD.GET_IDCPROX_SVC(AGD.IDCAGDCRG, AGD.IDCFLXOPE) AS IDC_PROX_SVC,
                    (SELECT TIP.NOMTIPLOC FROM WMS_CADTIPLOC TIP
                        WHERE TIP.IDCTIPLOC = (SELECT RTL.IDCTIPLOC
                                            FROM SAG_RELFLXOPETIPLOC RTL
                                            WHERE RTL.IDCFLXOPESVC = SAGAYARDDEV.AGD_PROCAGD.GET_IDCPROX_SVC(AGD.IDCAGDCRG, AGD.IDCFLXOPE))) AS PROX_SERVICO,
                    (SELECT RTL.IDCCHKLST FROM SAG_RELFLXOPETIPLOC RTL
                        WHERE RTL.IDCFLXOPESVC = SAGAYARDDEV.AGD_PROCAGD.GET_IDCPROX_SVC(AGD.IDCAGDCRG, AGD.IDCFLXOPE)) AS IDC_CHECKLIST_PROX
                FROM
                    AGD_MOVAGDCRG AGD
                    INNER JOIN SAG_CADTIPOPE OPE ON OPE.IDCTIPOPE = AGD.IDCTIPOPE
                    LEFT JOIN SAG_CADMOT MOT ON MOT.IDCMOT = AGD.IDCMOT
                    INNER JOIN SAG_CADVEC VEC ON VEC.IDCVEC = AGD.IDCVEC
                    LEFT JOIN WMS_CADLOC LOC ON LOC.IDCLOC = AGD.IDCLOC
                    LEFT JOIN WMS_CADTIPLOC TIP_ATUAL ON TIP_ATUAL.IDCTIPLOC = LOC.IDCTIPLOC
                WHERE
                    AGD.IDCSTE = {idcSite}
                    AND AGD.IDCSITAGD = 4 -- Situação Aguardando
                    AND SAGAYARDDEV.AGD_PROCAGD.GET_SVCLIB_LOCAL(AGD.IDCAGDCRG, {idcTipoLocal}) > 0
                ORDER BY AGD.DATCHEGADA";

            var resultList = new List<VeiculoAguardandoServicoDTO>();
            using var connection = new OracleConnection(_connectionString);
            using var command = new OracleCommand(query, connection);

            try
            {
                await connection.OpenAsync();
                using var reader = await command.ExecuteReaderAsync();

                while (await reader.ReadAsync())
                {
                    resultList.Add(MapReaderToVeiculoAguardandoServico(reader));
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Erro: {ex.Message}");
                throw new Exception($"Erro ao executar GetVeiculosAguardandoServicoDetalhadoAsync: {ex.Message}", ex);
            }

            return resultList;
        }

        public class VeiculoAguardandoServicoDTO
        {
            public long IdcAgendamento { get; set; }
            public long IdcSite { get; set; }
            public string CodigoAgendamento { get; set; } = string.Empty;
            public DateTime Data { get; set; }
            public DateTime? DataChegada { get; set; }
            public DateTime? DataInicioAtendimento { get; set; }
            public long? IdcMotorista { get; set; }
            public string? NomeMotorista { get; set; }
            public string? CpfMotorista { get; set; }
            public long? IdcVeiculo { get; set; }
            public string? PlacaVeiculo { get; set; }
            public string? NomeModeloVeiculo { get; set; }
            public long? IdcLocal { get; set; }
            public string? NomeLocalAtual { get; set; }
            public string? TipoLocalAtual { get; set; }
            public long? IdcRota { get; set; }
            public string? CodigoRota { get; set; }
            public string? NomeRota { get; set; }
            public long? IdcFluxoOperacao { get; set; }
            public string? NomeFluxoOperacao { get; set; }
            public string? NomeTransportadora { get; set; }
            public string? ProximoServico { get; set; }
            public int? IdcChecklistProximo { get; set; }
            public int SituacaoAgendamento { get; set; }
            public bool LiberadoParaServico { get; set; }
        }

        private VeiculoAguardandoServicoDTO MapReaderToVeiculoAguardandoServico(OracleDataReader reader)
        {
            return new VeiculoAguardandoServicoDTO
            {
                IdcAgendamento = reader.GetInt64("IDCAGDCRG"),
                IdcSite = reader.GetInt64("IDCSTE"),
                CodigoAgendamento = reader.GetString("CODAGD") ?? string.Empty,
                Data = reader.GetDateTime("DATAGD"),
                DataChegada = reader.IsDBNull("DATCHEGADA") ? null : reader.GetDateTime("DATCHEGADA"),
                DataInicioAtendimento = reader.IsDBNull("DATINIATD") ? null : reader.GetDateTime("DATINIATD"),
                IdcMotorista = reader.IsDBNull("IDCMOT") ? null : reader.GetInt64("IDCMOT"),
                NomeMotorista = reader.IsDBNull("NOMMOT") ? null : reader.GetString("NOMMOT"),
                CpfMotorista = reader.IsDBNull("DOCCPF") ? null : reader.GetString("DOCCPF"),
                IdcVeiculo = reader.IsDBNull("IDCVEC") ? null : reader.GetInt64("IDCVEC"),
                PlacaVeiculo = reader.IsDBNull("CODPLAVEC") ? null : reader.GetString("CODPLAVEC"),
                NomeModeloVeiculo = reader.IsDBNull("NOMMDLVEC") ? null : reader.GetString("NOMMDLVEC"),
                IdcLocal = reader.IsDBNull("IDCLOC") ? null : reader.GetInt64("IDCLOC"),
                NomeLocalAtual = reader.IsDBNull("NOMLOCAL_ATUAL") ? null : reader.GetString("NOMLOCAL_ATUAL"),
                TipoLocalAtual = reader.IsDBNull("NOMTIPLOC_ATUAL") ? null : reader.GetString("NOMTIPLOC_ATUAL"),
                IdcRota = reader.IsDBNull("IDCRTA") ? null : reader.GetInt64("IDCRTA"),
                CodigoRota = reader.IsDBNull("CODRTA") ? null : reader.GetString("CODRTA"),
                NomeRota = reader.IsDBNull("NOMRTA") ? null : reader.GetString("NOMRTA"),
                IdcFluxoOperacao = reader.IsDBNull("IDCFLXOPE") ? null : reader.GetInt64("IDCFLXOPE"),
                NomeFluxoOperacao = reader.IsDBNull("FLUXOOPE") ? null : reader.GetString("FLUXOOPE"),
                NomeTransportadora = reader.IsDBNull("NOMTRP") ? null : reader.GetString("NOMTRP"),
                ProximoServico = reader.IsDBNull("PROX_SERVICO") ? null : reader.GetString("PROX_SERVICO"),
                IdcChecklistProximo = reader.IsDBNull("IDC_CHECKLIST_PROX") ? null : reader.GetInt32("IDC_CHECKLIST_PROX"),
                SituacaoAgendamento = reader.GetInt32("IDCSITAGD"),
                LiberadoParaServico = !reader.IsDBNull("BOLVECLIB_SERVICO") && reader.GetInt32("BOLVECLIB_SERVICO") > 0
            };
        }
    }
}
