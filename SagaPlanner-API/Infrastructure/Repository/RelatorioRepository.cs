using Microsoft.EntityFrameworkCore;
using SagaPlanner_API.Application.DTOs.Agendamento;
using SagaPlanner_API.Infrastructure.Data; // Namespace do seu AppDbContext

namespace SagaPlanner_API.Infrastructure.Repository
{
    public class RelatorioRepository
    {
        private readonly AppDbContext _context;

        public RelatorioRepository(AppDbContext context)
        {
            _context = context;
        }
        public async Task<IEnumerable<HistoricoAgendamentoDTO>> ObterHistoricoAsync(
            DateTime? inicio, DateTime? fim, string? tipo, long idSite)
        {
            // 1) Base
            var baseQuery =
                from ag in _context.Agendamentos.AsNoTracking()
                join tr in _context.Transportadoras on ag.IdcTransportadora equals tr.IdcTransportadora into trJoin
                from tr in trJoin.DefaultIfEmpty()
                join ve in _context.Veiculos on ag.IdcVeiculo equals ve.IdcVeiculo into veJoin
                from ve in veJoin.DefaultIfEmpty()
                join mo in _context.Motoristas on ag.IdcMotorista equals mo.IdcMotorista into moJoin
                from mo in moJoin.DefaultIfEmpty()
                where ag.IdcSite == idSite
                select new
                {
                    ag.IdcAgendamento,
                    ag.Data,
                    ag.CodigoAgendamento,
                    ag.IdcTipoPedido,
                    Transportadora = tr != null ? tr.NomeTransportadora : "",
                    Veiculo = ve != null ? ve.PlacaVeiculo : "",
                    Motorista = mo != null ? mo.NomeMotorista : "",
                    ag.DataChegada,
                    ag.DataInicioAtendimento,
                    ag.DataSaida
                };

            if (inicio.HasValue) baseQuery = baseQuery.Where(x => x.Data >= inicio.Value);
            if (fim.HasValue) baseQuery = baseQuery.Where(x => x.Data < fim.Value.Date.AddDays(1));

            if (!string.IsNullOrWhiteSpace(tipo))
            {
                int? tipoId = tipo.Equals("Carga", StringComparison.OrdinalIgnoreCase) ? 1
                            : tipo.Equals("Descarga", StringComparison.OrdinalIgnoreCase) ? 2
                            : null;
                if (tipoId.HasValue) baseQuery = baseQuery.Where(x => x.IdcTipoPedido == tipoId.Value);
            }

            // Busca base em memória
            var baseRows = await baseQuery.ToListAsync();
            var ids = baseRows.Select(b => b.IdcAgendamento).ToList();

            // 2) Movimentações — agora usando a FK correta para agendamento
            var movRows = await (
                from mv in _context.MovimentacoesLocais.AsNoTracking()
                where ids.Contains(mv.IdcMovAgd)            // <<--- troque para o nome certo
                join loc in _context.Locais on mv.IdcLocal equals loc.IdcLocal into locJoin
                from loc in locJoin.DefaultIfEmpty()
                select new
                {
                    mv.IdcMovAgd,                           // <<--- leve a FK correta
                    NomeLocal = loc != null ? loc.NomeLocal : null,
                    mv.IdcLocal,
                    mv.Valor,
                    mv.DataHoraInicio,
                    mv.DataHoraFim,
                }
            ).ToListAsync();

            var movsByAgd = movRows
               .GroupBy(m => m.IdcMovAgd)                   // <<--- agrupe pela FK correta
               .ToDictionary(g => g.Key, g => g.OrderBy(x => x.DataHoraInicio).ToList());

            // 3) Projeção final em memória (aqui sim pode usar bool/strings)
            var result = baseRows.Select(b =>
            {
                var ops = movsByAgd.TryGetValue(b.IdcAgendamento, out var list) ? list : Enumerable.Empty<dynamic>();
                var movStr = string.Join(" | ", ops.Select(o =>
                {
                    var nome = o.NomeLocal ?? $"LOC {o.IdcLocal}";
                    var obrig = (o.Valor ?? 0) == 1;                      // bool só aqui
                    return nome + (obrig ? " (obrig.)" : "");
                }));

                return new HistoricoAgendamentoDTO
                {
                    Data = b.Data,
                    CodigoAgendamento = b.CodigoAgendamento,
                    Horario = b.Data.ToString("HH:mm"),
                    Tipo = b.IdcTipoPedido == 1 ? "Carga" : "Descarga",
                    Transportadora = b.Transportadora,
                    Veiculo = b.Veiculo,
                    Motorista = b.Motorista,
                    TempoEspera = b.DataChegada.HasValue && b.DataInicioAtendimento.HasValue
                        ? (b.DataInicioAtendimento.Value - b.DataChegada.Value).ToString(@"hh\:mm") : "",
                    TempoOperacao = b.DataInicioAtendimento.HasValue && b.DataSaida.HasValue
                        ? (b.DataSaida.Value - b.DataInicioAtendimento.Value).ToString(@"hh\:mm") : "",
                    TempoTotal = b.DataChegada.HasValue && b.DataSaida.HasValue
                        ? (b.DataSaida.Value - b.DataChegada.Value).ToString(@"hh\:mm") : "",
                    Movimentacoes = movStr
                };
            }).ToList();

            return result;
        }

        public class AgendamentoService
        {
            private readonly RelatorioRepository _relatorioRepository;

            public AgendamentoService(RelatorioRepository relatorioRepository)
            {
                _relatorioRepository = relatorioRepository;
            }

            public async Task<IEnumerable<HistoricoAgendamentoDTO>> ObterHistoricoAsync(
                DateTime? inicio, DateTime? fim, string? tipo, long idSite)
            {
                return await _relatorioRepository.ObterHistoricoAsync(inicio, fim, tipo, idSite);
            }
        }
    }
}
