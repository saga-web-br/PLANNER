using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using Oracle.ManagedDataAccess.Client;
using SagaPlanner_API.Application.DTOs.Ordem.Requests;
using SagaPlanner_API.Application.DTOs.Ordem.Responses;
using SagaPlanner_API.Application.DTOs.Ordem.Shared;
using SagaPlanner_API.Application.DTOs.Paginacao;
using SagaPlanner_API.Application.DTOs.Wms;
using SagaPlanner_API.Domain.Entities;
using SagaPlanner_API.Domain.Exceptions;
using SagaPlanner_API.Infrastructure.Data;
using System.Linq.Expressions;

namespace SagaPlanner_API.Infrastructure.Repository
{
    public class OrdemRepository
    {
        private readonly AppDbContext _context;

        public OrdemRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<PagedResult<OrdemResponseDTO>> ObterPaginaDeOrdens(long idcSite, FiltroOrdemDTO filtro)
        {
            var query = ObterOrdensQuery(idcSite, filtro);
            var totalCount = await query.CountAsync();

            query = AplicarOrdenacao(query, filtro.OrderBy, filtro.Ascendente);

            var items = await query
            .Skip((filtro.Pagina - 1) * filtro.Quantidade)
            .Take(filtro.Quantidade)
            .Select(MapToResponseDTOExpression())
            .AsNoTracking()
            .ToListAsync();

            return new PagedResult<OrdemResponseDTO>
            {
                Items = items,
                TotalCount = totalCount,
                PageNumber = filtro.Pagina,
                PageSize = filtro.Quantidade
            };
        }

        /// <summary>Todas as ordens do filtro (sem paginação), na ordenação pedida, exceto as informadas.</summary>
        public async Task<List<OrdemResponseDTO>> ObterCandidatasPreenchimento(
            long idcSite, FiltroOrdemDTO filtro, string? orderBy, bool ascendente, IReadOnlyCollection<long> excluir)
        {
            var query = ObterOrdensQuery(idcSite, filtro);
            if (excluir.Count > 0)
            {
                query = query.Where(o => !excluir.Contains(o.IdcOrdem));
            }

            return await AplicarOrdenacao(query, orderBy, ascendente)
            .Select(MapToResponseDTOExpression())
            .AsNoTracking()
            .ToListAsync();
        }

        /// <summary>Soma de peso, volumes e valor das ordens informadas (do site), e quantas existem.</summary>
        public async Task<(int Quantidade, decimal Peso, int Volumes, decimal Valor)> SomarOrdens(
            long idcSite, IReadOnlyCollection<long> idcOrdens)
        {
            if (idcOrdens.Count == 0) return (0, 0, 0, 0);

            var ordens = await _context.Ordens
            .Where(o => o.IdcSite == idcSite && idcOrdens.Contains(o.IdcOrdem))
            .Select(o => new { o.Peso, o.NumeroVolume, o.Valor })
            .AsNoTracking()
            .ToListAsync();

            return (ordens.Count, ordens.Sum(o => o.Peso), ordens.Sum(o => o.NumeroVolume), ordens.Sum(o => o.Valor));
        }

        public async Task<OrdemResponseDTO?> ObterPorId(long idc)
        {
            return await _context.Ordens
            .Where(o => o.IdcOrdem == idc)
            .Select(MapToResponseDTOExpression())
            .AsNoTracking()
            .FirstOrDefaultAsync();
        }

        public async Task<Ordem?> ObterPorIdInterno(long idc)
        {
            return await _context.Ordens
            .FirstOrDefaultAsync(x => x.IdcOrdem == idc);
        }

        public async Task<OrdemResponseDTO?> ObterPorNumero(long idcSite, string numero)
        {
            return await _context.Ordens
            .Where(o => o.Numero == numero && o.IdcSite == idcSite)
            .Select(MapToResponseDTOExpression())
            .AsNoTracking()
            .FirstOrDefaultAsync();
        }

        public async Task<Ordem?> ObterPorNumeroInterno(long idcSite, string numero)
        {
            return await _context.Ordens
            .FirstOrDefaultAsync(o => o.Numero == numero && o.IdcSite == idcSite);
        }

        public async Task<IEnumerable<OrdemResponseDTO>> ObterDtosPorAgendamento(long idcAgendamento)
        {
            return await _context.Ordens
            .Where(x => x.IdcAgendamento == idcAgendamento)
            .Select(MapToResponseDTOExpression())
            .AsNoTracking()
            .ToListAsync();
        }

        public async Task<ConfirmaAgendamentoYmsDTO> ObterConfirmacaoParaWms(long idcAgendamento)
        {
            var agendamento = await _context.Agendamentos
            .Where(a => a.IdcAgendamento == idcAgendamento)
            .Join(_context.Sites, a => a.IdcSite, s => (long)s.IdcSite, (a, s) => new
            {
                s.CodigoSite,
                a.Data,
                CodigoTransportadora = _context.Transportadoras.Where(t => t.IdcTransportadora == a.IdcTransportadora).Select(t => t.CodigoProprietario).FirstOrDefault(),
                PlacaVeiculo = _context.Veiculos.Where(v => v.IdcVeiculo == a.IdcVeiculo).Select(v => v.PlacaVeiculo).FirstOrDefault()
            })
            .FirstAsync();

            var pedidos = await ObterPedidosParaWms([idcAgendamento]);
            return new ConfirmaAgendamentoYmsDTO(agendamento.CodigoSite, agendamento.Data, idcAgendamento,
                agendamento.CodigoTransportadora, agendamento.PlacaVeiculo, pedidos.Select(p => p.Pedido).ToList());
        }

        /// <summary>Chave no WMS de cada ordem dos agendamentos. O proprietário fica no cadastro de transportadoras.</summary>
        public async Task<List<PedidoWmsDoAgendamento>> ObterPedidosParaWms(List<long> idcsAgendamento)
        {
            return await _context.Ordens
            .Where(o => o.IdcAgendamento != null && idcsAgendamento.Contains(o.IdcAgendamento.Value))
            .Select(o => new PedidoWmsDoAgendamento(o.IdcAgendamento!.Value, new PedidoAgendamentoYmsDTO(
                o.Numero,
                _context.Transportadoras.Where(p => p.IdcTransportadora == o.IdcProprietario).Select(p => p.CodigoProprietario).FirstOrDefault(),
                o.TipoOperacao)))
            .ToListAsync();
        }

        public async Task<IEnumerable<Rota>> ObterTodasRotasComFaixas(long idcTransportadora)
        {
            return await _context.Rotas
            .AsNoTracking()
            .Include(r => r.FaixasCep)
            .Where(r => r.IdcTransportadora == idcTransportadora && r.FaixasCep.Any())
            .ToListAsync();
        }

        public async Task<Ordem> CriarOrdem(Ordem ordem)
        {
            //Console.WriteLine(ordem);
            _context.Ordens.Add(ordem);
            await _context.SaveChangesAsync();
            return ordem;
        }

        public async Task SalvarAlteracoes()
        {
            await _context.SaveChangesAsync();
        }

        public async Task<IDbContextTransaction> IniciarTransacao()
        {
            return await _context.Database.BeginTransactionAsync();
        }

        /// <summary>Apaga as mercadorias gravadas da ordem e grava as recebidas (roda na transação aberta, se houver).</summary>
        public async Task SubstituirSkusOrdem(long idcOrdem, IEnumerable<OrdemSkuCodigoDTO> skus)
        {
            await _context.Database.ExecuteSqlInterpolatedAsync(
                $"DELETE FROM SAG_MOVAGDORDSKU WHERE IDCORDCRG = {idcOrdem}");

            foreach (var sku in skus)
            {
                await _context.Database.ExecuteSqlInterpolatedAsync($@"
                    INSERT INTO SAG_MOVAGDORDSKU
                        (IDCORDCRG, CODMER, DESMER,
                         QTDEMB_CAX, QTDESQ_CAX, LARG_CAX, ALTURA_CAX, PROF_CAX, PESO_CAX,
                         QTDESQ_UND, LARG_UND, ALTURA_UND, PROF_UND, PESO_UND,
                         QTDESQPAD_CAX)
                    VALUES
                        ({idcOrdem}, {sku.Codmer}, {sku.DescricaoMercadoria},
                         {sku.QtdEmbalagemCaixa}, {sku.QtdEsqCaixa}, {sku.LarguraCaixa}, {sku.AlturaCaixa}, {sku.ProfundidadeCaixa}, {sku.PesoCaixa},
                         {sku.QtdEsqUnidade}, {sku.LarguraUnidade}, {sku.AlturaUnidade}, {sku.ProfundidadeUnidade}, {sku.PesoUnidade},
                         {sku.QtdEsqPadraoCaixa})");
            }
        }

        public async Task DeletarOrdem(Ordem ordem)
        {
            _context.Ordens.Remove(ordem);
            await _context.SaveChangesAsync();
        }

        public async Task<Site?> ObterSitePorCodigo(string codigo, int idcEmpresa)
        {
            return await _context.Sites.AsNoTracking()
            .FirstOrDefaultAsync(s => s.CodigoSite == codigo && s.IdcEmpresa == idcEmpresa);
        }

        /// <summary>Transportadora ou proprietário: os dois ficam no mesmo cadastro (SAG_CADPSS).</summary>
        public async Task<Transportadora?> ObterPessoaPorCodigo(string codigo, int idcEmpresa)
        {
            return await _context.Transportadoras.AsNoTracking()
            .FirstOrDefaultAsync(t => t.CodigoProprietario == codigo && t.IdcEmpresa == idcEmpresa);
        }

        public async Task<Local?> ObterLocalPorCodigo(string codigo, long idcSite)
        {
            return await _context.Locais.AsNoTracking()
            .FirstOrDefaultAsync(l => l.CodigoLocal == codigo && l.IdcSite == idcSite);
        }

        public async Task<bool> RotaExiste(int idcRota)
        {
            return await _context.Rotas.CountAsync(r => r.IdcRota == idcRota) > 0;
        }

        public async Task<bool> CidadeExiste(int idcCidade)
        {
            return await _context.Database
                .SqlQuery<int>($"SELECT COUNT(*) AS \"Value\" FROM SAG_CADCID WHERE IDCCID = {idcCidade}")
                .SingleAsync() > 0;
        }

        /// <summary>Cidade por nome + UF + país, pelas functions do banco: AGD_PROCAGD.GETIDC_PAIS -> GETIDC_UFE -> GETIDC_CIDADE.</summary>
        public async Task<int?> ObterIdcCidadePorNome(string nomeCidade, string? uf, string? pais)
        {
            // No Oracle '' é NULL: UF/país ausentes vão nulos para as functions.
            string nome = nomeCidade.Trim();
            string ufNome = uf?.Trim() ?? "";
            string paisNome = pais?.Trim() ?? "";

            return await _context.Database
                .SqlQuery<int?>($@"
                    SELECT AGD_PROCAGD.GETIDC_CIDADE (
                               AGD_PROCAGD.GETIDC_UFE (
                                   AGD_PROCAGD.GETIDC_PAIS ({paisNome}),
                                   {ufNome}),
                               {nome}) AS ""Value""
                      FROM DUAL")
                .SingleAsync();
        }

        /// <summary>
        /// Cadastra a cidade na UF achada por GETIDC_PAIS -> GETIDC_UFE. UF não cadastrada: não cria nada (null).
        /// SGLCID = IDCCID, como o SAG_CADLOC do WMS (o WMS não tem sigla de cidade); só números, não colide com nome na busca.
        /// Usa a transação aberta no contexto. Falha do banco (nome maior que a coluna, índice) sobe como exceção.
        /// </summary>
        public async Task<int?> CadastrarCidade(string nomeCidade, string? uf, string? pais)
        {
            string nome = nomeCidade.Trim().ToUpper();
            string ufNome = uf?.Trim() ?? "";
            string paisNome = pais?.Trim() ?? "";

            int? idcUf = await _context.Database
                .SqlQuery<int?>($@"
                    SELECT AGD_PROCAGD.GETIDC_UFE (AGD_PROCAGD.GETIDC_PAIS ({paisNome}), {ufNome}) AS ""Value""
                      FROM DUAL")
                .SingleAsync();

            if (idcUf == null)
            {
                return null;
            }

            var pIdcCidade = new OracleParameter("pIdcCidade", OracleDbType.Int32, System.Data.ParameterDirection.Output);
            await _context.Database.ExecuteSqlRawAsync(@"
                DECLARE
                    vIdcCidade   NUMBER;
                BEGIN
                    INSERT INTO SAG_CADCID (IDCEST, SGLCID, NOMCID)
                         VALUES (:pIdcUf, '-', :pNome)
                      RETURNING IDCCID INTO vIdcCidade;

                    UPDATE SAG_CADCID
                       SET SGLCID = SUBSTR (TO_CHAR (vIdcCidade), 1, 5)
                     WHERE IDCCID = vIdcCidade;

                    :pIdcCidade := vIdcCidade;
                END;",
                new OracleParameter("pIdcUf", idcUf.Value),
                new OracleParameter("pNome", nome),
                pIdcCidade);

            return int.Parse(pIdcCidade.Value.ToString()!);
        }

        public record AgendamentoAssociacaoDTO(long IdcAgendamento, DateTime DataAgendamento);
        public async Task AssociarOrdensAgendamento(List<long> idcOrdens, AgendamentoAssociacaoDTO agendamento)
        {
            await _context.Ordens
            .Where(o => idcOrdens.Contains(o.IdcOrdem))
            .ExecuteUpdateAsync(s => s
            .SetProperty(o => o.IdcAgendamento, o => agendamento.IdcAgendamento)
            .SetProperty(o => o.Data, o => agendamento.DataAgendamento)
            .SetProperty(o => o.Status, o => (int)StatusOrdem.Agendada));
        }

        public async Task AssociarOrdensAgendamento(List<long> idcOrdens, long idcAgendamento)
        {
            var dataDoAgendamento = await _context.Agendamentos
            .Where(a => a.IdcAgendamento == idcAgendamento)
            .Select(a => a.Data)
            .FirstOrDefaultAsync();

            if (dataDoAgendamento == default)
            {
                throw new NotFoundException($"Agendamento com Idc '{idcAgendamento}' no encontrado.");
            }
        }

        public async Task DesassociarOrdensAgendamento(long idcAgendamento)
        {
            await _context.Ordens
            .Where(o => o.IdcAgendamento == idcAgendamento)
            .ExecuteUpdateAsync(s => s
            .SetProperty(o => o.IdcAgendamento, o => null)
            .SetProperty(o => o.Status, o => (int)StatusOrdem.Pendente));
        }

        private IQueryable<Ordem> ObterOrdensQuery(long idcSite, FiltroOrdemDTO filtro)
        {
            var query = _context.Ordens.Where(o => o.IdcSite == idcSite);

            if (filtro.IdcTransportadora.HasValue)
            {
                query = query.Where(o => o.IdcTransportadora == filtro.IdcTransportadora.Value);
            }

            if (filtro.StatusCode.HasValue)
            {
                query = query.Where(o => o.Status == filtro.StatusCode.Value);
            }

            if (filtro.Numero != null)
            {
                Console.WriteLine(filtro.Numero);
                query = query.Where(o => o.Numero == filtro.Numero);
            }

            if (!string.IsNullOrWhiteSpace(filtro.NumeroAgrupamento))
            {
                string agrupamento = filtro.NumeroAgrupamento.Trim();
                query = query.Where(o => o.NumeroAgrupamento == agrupamento);
            }

            if (filtro.TipoOperacao.HasValue)
            {
                query = query.Where(o => o.TipoOperacao == filtro.TipoOperacao.Value);
            }

            if (filtro.SemRota == true)
            {
                query = query.Where(o => o.IdcRota == null || o.IdcRota == 0);
            }
            else if (filtro.IdcRota.HasValue)
            {
                query = query.Where(o => o.IdcRota == filtro.IdcRota.Value);
            }

            if (filtro.SemFluxo == true)
            {
                query = query.Where(o => o.IdcFluxoOperacao == null || o.IdcFluxoOperacao == 0);
            }
            else if (filtro.IdcFluxoOperacao.HasValue)
            {
                query = query.Where(o => o.IdcFluxoOperacao == filtro.IdcFluxoOperacao.Value);
            }

            if (filtro.SomenteAtrasadas == true)
            {
                query = query.Where(o => o.Data < DateTime.Today && o.Status != (int)StatusOrdem.Finalizado);
            }

            if (filtro.DataInicio.HasValue)
            {
                query = query.Where(o => o.Data >= filtro.DataInicio.Value);
            }

            if (filtro.DataFim.HasValue)
            {
                query = query.Where(o => o.Data < filtro.DataFim.Value.AddDays(1));
            }

            return query;
        }

        private IQueryable<Ordem> AplicarOrdenacao(IQueryable<Ordem> query, string? orderBy, bool? ascendente)
        {
            var direcaoAscendente = ascendente ?? true;

            switch (orderBy?.ToLowerInvariant())
            {
                case "numero":
                    return direcaoAscendente ? query.OrderBy(o => o.Numero) : query.OrderByDescending(o => o.Numero);
                case "data":
                    return direcaoAscendente ? query.OrderBy(o => o.Data) : query.OrderByDescending(o => o.Data);
                case "peso":
                    return direcaoAscendente ? query.OrderBy(o => o.Peso) : query.OrderByDescending(o => o.Peso);
                case "numerovolume":
                    return direcaoAscendente ? query.OrderBy(o => o.NumeroVolume) : query.OrderByDescending(o => o.NumeroVolume);
                case "valor":
                    return direcaoAscendente ? query.OrderBy(o => o.Valor) : query.OrderByDescending(o => o.Valor);
                case "tipooperacao":
                    return direcaoAscendente ? query.OrderBy(o => o.TipoOperacao) : query.OrderByDescending(o => o.TipoOperacao);
                case "quantidadesku":
                    return direcaoAscendente ? query.OrderBy(o => o.QuantidadeSKU) : query.OrderByDescending(o => o.QuantidadeSKU);
                default:
                    return query.OrderByDescending(o => o.Data);
            }
        }

        public static Expression<Func<Ordem, OrdemResponseDTO>> MapToResponseDTOExpression()
        {
            return o => new OrdemResponseDTO
            {
                IdcOrdem = o.IdcOrdem,
                IdcSite = o.IdcSite,
                IdcLoteWMS = o.IdcLoteWMS,
                Numero = o.Numero,
                Data = o.Data,
                IdcProprietario = o.IdcProprietario,
                IdcTransportadora = o.IdcTransportadora,
                NomeTransportadora = o.Transportadora != null ? o.Transportadora.NomeTransportadora : "Sem Transportadora",
                Peso = o.Peso,
                NumeroVolume = o.NumeroVolume,
                Valor = o.Valor,
                Observacao = o.OBS,
                TipoOperacao = o.TipoOperacao,
                IdcLocalPrevisto = o.IdcLocalPrevisto,
                NumeroAgrupamento = o.NumeroAgrupamento,
                IdcAgendamento = o.IdcAgendamento,
                IdcRota = o.IdcRota,
                NomeRota = o.Rota != null ? o.Rota.NomeRota : "Sem Rota",
                Status = o.Status ?? 1,
                TipoOperacaoNome = o.TipoOperacao == 1 ? "Carga" : o.TipoOperacao == 2 ? "Descarga" : "Indefinido",
                QuantidadeSKU = o.QuantidadeSKU,
                IdcFluxoOperacao = o.IdcFluxoOperacao
            };
        }

        public async Task<int> QuantidadeOrdensAtrasadasCarga(int idcSite)
        {
            var quantidade = await _context.Ordens
                .Where(x => x.IdcSite == idcSite
                         && x.Data < DateTime.Today
                         && x.TipoOperacao == 1
                         && x.Status != (int)StatusOrdem.Finalizado)
                .CountAsync();

            return quantidade;
        }
    }
}
