using Microsoft.EntityFrameworkCore;
using SagaPlanner_API.Application.DTOs.Agendamento.Responses;
using SagaPlanner_API.Application.DTOs.Agendamento.Shared;
using SagaPlanner_API.Application.DTOs.Local;
using SagaPlanner_API.Application.DTOs.Ordem.Shared;
using SagaPlanner_API.Application.DTOs.Veiculo.Responses;
using SagaPlanner_API.Application.DTOs.Wms;
using SagaPlanner_API.Application.Services;
using SagaPlanner_API.Domain.Entities;
using SagaPlanner_API.Domain.Exceptions;
using SagaPlanner_API.Infrastructure.Data;
using System.Drawing;
using System.Linq.Expressions;
using static SagaPlanner_API.Infrastructure.Repository.OrdemRepository;

namespace SagaPlanner_API.Infrastructure.Repository
{
    public class AgendamentoRepository
    {
        private readonly AppDbContext _context;
        private readonly PackageGatewayService _packageGatewayService;

        public AgendamentoRepository(AppDbContext context, PackageGatewayService packageGatewayService)
        {
            _context = context;
            _packageGatewayService = packageGatewayService;
        }

        public async Task<IEnumerable<AgendamentoResponse>> ObterAgendamentos(long idcSite, FiltroAgendamentoDTO filtro)
        {
            var query = ConstruirQueryFiltrada(idcSite, filtro);

            HashSet<string> includes = new HashSet<string>(filtro.Includes.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
                                                             .Select(s => s.ToLowerInvariant()));

            if (!filtro.IncluirFinalizados)
            {
                query = query.Where(x => x.SituacaoAgendamento != (int)SituacaoAgendamento.Finalizado && x.SituacaoAgendamento != (int)SituacaoAgendamento.Cancelado);
            }

            query = query.OrderByDescending(a => a.Data);

            return await query
                .AsNoTracking()
                .Select(MapToResponseExpression(
                    includes.Contains("motorista"),
                    includes.Contains("rota"),
                    includes.Contains("local"),
                    includes.Contains("veiculo"),
                    includes.Contains("ordens"),
                    includes.Contains("fluxooperacao")
                ))
                .ToListAsync();
        }
        public async Task<List<AgendamentoPortaria>> ObterAgendamentosPortaria(int idcSite)
        {
            var agendamentos = await _context.Agendamentos
                .Include(a => a.Motorista)
                .Include(a => a.Local)
                .Include(a => a.Veiculo)
                    .ThenInclude(v => v.ModeloVeiculo)
                .Include(a => a.Ordens)
                    .ThenInclude(o => o.Transportadora)
                .Where(a => a.IdcSite == idcSite && a.SituacaoAgendamento != 2)
                .Select(a => new AgendamentoPortaria
                {
                    IdcAgendamento = a.IdcAgendamento,
                    CodigoAgendamento = a.CodigoAgendamento,
                    Data = a.DataChegada ?? a.Data,
                    DataChegada = a.DataChegada,
                    NomeMotorista = a.Motorista != null ? a.Motorista.NomeMotorista : null,
                    CarteiraHabilitacao = a.Motorista != null ? a.Motorista.CarteiraHabilitacao : null,
                    PlacaVeiculo = a.Veiculo != null ? a.Veiculo.PlacaVeiculo : null,
                    NomeModeloVeiculo = a.Veiculo != null && a.Veiculo.ModeloVeiculo != null
                        ? a.Veiculo.ModeloVeiculo.NomeModeloVeiculo
                        : null,
                    TipoPedido = a.IdcTipoPedido,
                    Situacao = a.SituacaoAgendamento,
                    NomeLocal = a.Local.NomeLocal,
                    IdcTransportadora = a.IdcTransportadora,
                    NomeTransportadora = a.Ordens
                                             .Select(o => o.Transportadora.NomeTransportadora)
                                             .FirstOrDefault()

                })
                .ToListAsync();

            return agendamentos;
        }



        public async Task<AgendamentoResponse?> ObterAgendamentoPorId(long idcAgendamento)
        {
            var result = await _context.Agendamentos
                .AsNoTracking()
                .Where(a => a.IdcAgendamento == idcAgendamento)
                .Select(MapToResponseExpression(
                    true, true, true, true, true, true
                ))
                .FirstOrDefaultAsync();

            return result;
        }



        public async Task<Agendamento?> ObterAgendamentoPorIdInterno(long idc)
        {
            return await _context.Agendamentos
                .Include(a => a.Ordens)
                .Include(a => a.Motorista)
                .Include(a => a.Veiculo)
                .Include(a => a.Rota)
                .Include(a => a.FluxoOperacao)
                .Include(a => a.Local)
                .FirstOrDefaultAsync(x => x.IdcAgendamento == idc);
        }

        public async Task<AgendamentoResponse?> ObterAgendamentoPorIdentificador(string tipo, string identificador, long idcSite, long idcEmpresa, int intervaloHoras, string includes)
        {
            var agora = DateTime.Now;
            var inicio = agora.AddHours(-intervaloHoras);
            var fim = agora.AddHours(intervaloHoras);

            var query = _context.Agendamentos
                .AsNoTracking()
                .Where(x => x.IdcSite == idcSite &&
                                x.Data >= inicio &&
                                x.Data <= fim &&
                                x.SituacaoAgendamento == (int)SituacaoAgendamento.AguardandoConfirmacao
                );

            switch (tipo.ToLower())
            {
                case "cnh":
                    query = query.Where(x => x.Motorista != null && x.Veiculo != null && x.Motorista.CarteiraHabilitacao == identificador && x.IdcVeiculo != null &&
                                             _context.Transportadoras.Any(t => t.IdcTransportadora == x.Motorista.IdcTransportadora && t.IdcEmpresa == idcEmpresa));
                    break;
                case "placa":
                    query = query.Where(x => x.Motorista != null && x.Veiculo != null && x.Veiculo.PlacaVeiculo == identificador /*&& x.IdcMotorista != null*/ &&
                                             _context.Transportadoras.Any(t => t.IdcTransportadora == x.Veiculo.IdcTransportadora && t.IdcEmpresa == idcEmpresa));
                    break;
                default:
                    throw new NotFoundException($"Tipo de busca '{tipo}' não suportado.");
            }

            return await query.Select(MapToResponseExpression(
                includes.Contains("motorista"),
                includes.Contains("rota"),
                includes.Contains("local"),
                includes.Contains("veiculo"),
                includes.Contains("ordens"),
                includes.Contains("fluxooperacao")
            )).FirstOrDefaultAsync();
        }

        public async Task<long> CriarAgendamento(Agendamento agendamento)
        {
            _context.Agendamentos.Add(agendamento);
            await _context.SaveChangesAsync();
            return agendamento.IdcAgendamento;
        }

        public async Task AtualizarAgendamento(Agendamento agendamento)
        {
            _context.Agendamentos.Update(agendamento);
            await _context.SaveChangesAsync();
        }

        public async Task DeletarAgendamento(long idcAgendamento)
        {
            await _context.Agendamentos
                .Where(a => a.IdcAgendamento == idcAgendamento)
                .ExecuteDeleteAsync();
        }

        public async Task CancelarAgendamento(long idcAgendamento)
        {
            await _context.Agendamentos
                .Where(a => a.IdcAgendamento == idcAgendamento)
                .ExecuteUpdateAsync(a => a.SetProperty(x => x.SituacaoAgendamento, (int)SituacaoAgendamento.Cancelado));
        }

        public async Task AtualizarSituacaoWms(long idcAgendamento, SituacaoAvisoWms situacao)
        {
            await _context.Agendamentos
                .Where(a => a.IdcAgendamento == idcAgendamento)
                .ExecuteUpdateAsync(a => a.SetProperty(x => x.SituacaoWms, (int)situacao));
        }

        /// <summary>
        /// Agendamentos em atendimento numa doca do site, com o local de cada um.
        /// Doca é o local de entrada ou saída, como na tela de pátio. Locais internos (serviços) e de espera ficam de fora.
        /// </summary>
        public async Task<Dictionary<long, long>> ObterEmAtendimentoNasDocas(long idcSite)
        {
            return await _context.Agendamentos
                .Where(a => a.IdcSite == idcSite
                    && a.SituacaoAgendamento == (int)SituacaoAgendamento.EmAtendimento
                    && _context.Locais.Any(l => l.IdcLocal == a.IdcLocal
                        && _context.TiposLocais.Any(t => t.IdcTipoLocal == l.IdcTipoLocal
                            && (t.IdcTipoOperacao == (int)LocaisTipoOperacaoEnum.Entrada || t.IdcTipoOperacao == (int)LocaisTipoOperacaoEnum.Saida))))
                .ToDictionaryAsync(a => a.IdcAgendamento, a => a.IdcLocal!.Value);
        }

        public async Task<Local> AgendamentoChegada(long idcAgendamento)
        {
            var agendamento = await _context.Agendamentos.FindAsync(idcAgendamento) ?? throw new NotFoundException("Agendamento não encontrado");

            if (!agendamento.IdcFluxoOperacao.HasValue)
            {
                throw new InvalidOperationException("Agendamento não possui fluxo de operação definido");
            }

            // busca o próximo serviço no fluxo
            var proximoServico = await _packageGatewayService.GetProxSvcAsync((int)idcAgendamento, agendamento.IdcFluxoOperacao.Value);

            if (proximoServico == null)
            {
                // se próximo serviço for nulo, pode sair, finaliza o agendamento
                agendamento.SituacaoAgendamento = (int)SituacaoAgendamento.Finalizado;
                agendamento.DataSaida = DateTime.Now;
                agendamento.IdcLocal = null;

                await _context.Ordens
                    .Where(o => o.IdcAgendamento == idcAgendamento)
                    .ExecuteUpdateAsync(o => o.SetProperty(x => x.Status, (int)StatusOrdem.Finalizado));

                await _context.SaveChangesAsync();
                throw new InvalidOperationException("Fluxo finalizado - não há próximo local");
            }

            // busca locais do tipo especificado no próximo serviço
            var locaisDisponiveis = await (from l in _context.Locais
                                           join tl in _context.TiposLocais on l.IdcTipoLocal equals tl.IdcTipoLocal
                                           where tl.IdcTipoLocal == proximoServico.IdcTipLoc && l.IdcSite == agendamento.IdcSite
                                           orderby l.NroSequenciaEntrada
                                           select new
                                           {
                                               Local = l,
                                               TipoOperacao = tl.IdcTipoOperacao,
                                               OcupacaoAtual = _context.Agendamentos.Count(a => a.IdcLocal == l.IdcLocal)
                                           })
                                            .AsNoTracking()
                                            .ToListAsync();

            if (!locaisDisponiveis.Any())
            {
                var tipoLocal = await _context.TiposLocais.FindAsync((long)proximoServico.IdcTipLoc);
                throw new NotFoundException($"Nenhum local do tipo '{tipoLocal?.NomeTipoLocal}' disponível");
            }

            Local localEscolhido;

            // se for local de espera ou interno, sempre coloca mesmo se cheio
            if (locaisDisponiveis.First().TipoOperacao == (int)LocaisTipoOperacaoEnum.Espera || locaisDisponiveis.First().TipoOperacao == (int)LocaisTipoOperacaoEnum.Interno)
            {
                var localDisponivel = locaisDisponiveis.FirstOrDefault(x => x.OcupacaoAtual < x.Local.QuantidadeMaxVeiculo);
                localEscolhido = localDisponivel?.Local ?? locaisDisponiveis.First().Local;
            }
            else
            {
                // para outros tipos, verifica se há local disponível
                var localDisponivel = locaisDisponiveis.FirstOrDefault(x => x.OcupacaoAtual < x.Local.QuantidadeMaxVeiculo);
                if (localDisponivel == null)
                {
                    var tipoLocal = await _context.TiposLocais.FindAsync((long)proximoServico.IdcTipLoc);
                    throw new InvalidOperationException($"Local '{tipoLocal?.NomeTipoLocal}' do tipo está ocupado e é o próximo passo do fluxo");
                }
                localEscolhido = localDisponivel.Local;
            }

            agendamento.SituacaoAgendamento = (int)SituacaoAgendamento.Aguardando;
            agendamento.DataChegada = DateTime.Now;
            agendamento.IdcLocal = localEscolhido.IdcLocal;

            await _context.SaveChangesAsync();
            return localEscolhido;
        }

        public async Task<Local?> AgendamentoSaida(long idcAgendamento)
        {
            var agendamento = await _context.Agendamentos.FindAsync(idcAgendamento) ?? throw new NotFoundException("Agendamento não encontrado");

            if (!agendamento.IdcFluxoOperacao.HasValue)
            {
                throw new InvalidOperationException("Agendamento não possui fluxo de operação definido");
            }


            // busca o próximo serviço no fluxo
            var proximoServico = await _packageGatewayService.GetProxSvcAsync((int)idcAgendamento, agendamento.IdcFluxoOperacao.Value);
            //Console.WriteLine(proximoServico.IdcTipLoc);

            if (proximoServico == null)
            {
                // se não há próximo serviço, finaliza o agendamento
                agendamento.SituacaoAgendamento = (int)SituacaoAgendamento.Finalizado;
                agendamento.DataSaida = DateTime.Now;
                agendamento.IdcLocal = null;

                await _context.Ordens
                    .Where(o => o.IdcAgendamento == idcAgendamento)
                    .ExecuteUpdateAsync(o => o.SetProperty(x => x.Status, (int)StatusOrdem.Finalizado));

                await _context.SaveChangesAsync();
                return null;
            }

            // busca locais do tipo especificado no próximo serviço
            var locaisDisponiveis = await (from l in _context.Locais
                                           join tl in _context.TiposLocais on l.IdcTipoLocal equals tl.IdcTipoLocal
                                           where tl.IdcTipoLocal == proximoServico.IdcTipLoc && l.IdcSite == agendamento.IdcSite
                                           orderby l.NroSequenciaEntrada
                                           select new
                                           {
                                               Local = l,
                                               TipoOperacao = tl.IdcTipoOperacao,
                                               OcupacaoAtual = _context.Agendamentos.Count(a => a.IdcLocal == l.IdcLocal)
                                           })
                                            .AsNoTracking()
                                            .ToListAsync();

            if (!locaisDisponiveis.Any())
            {
                var tipoLocal = await _context.TiposLocais.FindAsync((long)proximoServico.IdcTipLoc);
                throw new NotFoundException($"Nenhum local do tipo '{tipoLocal?.NomeTipoLocal}' disponível");
            }

            Local localEscolhido;

            if (locaisDisponiveis.First().TipoOperacao == (int)LocaisTipoOperacaoEnum.Espera || locaisDisponiveis.First().TipoOperacao == (int)LocaisTipoOperacaoEnum.Interno)
            {
                localEscolhido = locaisDisponiveis.First().Local;
            }
            else
            {
                // para outros tipos, verifica se há local disponível
                var localDisponivel = locaisDisponiveis.FirstOrDefault(x => x.OcupacaoAtual < x.Local.QuantidadeMaxVeiculo);
                if (localDisponivel == null)
                {
                    var tipoLocal = await _context.TiposLocais.FindAsync((long)proximoServico.IdcTipLoc);
                    throw new InvalidOperationException($"Local do tipo '{tipoLocal?.NomeTipoLocal}' está ocupado e é o próximo passo do fluxo");
                }
                localEscolhido = localDisponivel.Local;
            }

            agendamento.IdcLocal = localEscolhido.IdcLocal;
            // força o update do local do agendamento, mesmo se for igual (o anterior é igual ao novo),
            // para o trigger de movimentação local ser executado.
            _context.Entry(agendamento).Property(a => a.IdcLocal).IsModified = true;
            agendamento.SituacaoAgendamento = (int)SituacaoAgendamento.Aguardando;

            await _context.SaveChangesAsync();
            return localEscolhido;
        }

        public async Task AssociarLocalAgendamento(long idcLocal, long idcAgendamento)
        {
            var agendamento = await _context.Agendamentos.FindAsync(idcAgendamento) ?? throw new NotFoundException("Agendamento não encontrado.");

            var localData = await (from l in _context.Locais
                                   join tl in _context.TiposLocais on l.IdcTipoLocal equals tl.IdcTipoLocal
                                   where l.IdcLocal == idcLocal
                                   select new { Local = l, TipoLocal = tl })
                                    .FirstOrDefaultAsync();


            if (localData == null || localData.TipoLocal == null)
            {
                throw new NotFoundException("Local não encontrado.");
            }

            var local = localData.Local;

            if (localData.TipoLocal.IdcTipoOperacao != (int)LocaisTipoOperacaoEnum.Interno &&
                localData.TipoLocal.IdcTipoOperacao != (int)LocaisTipoOperacaoEnum.Espera)
            {
                var ocupacaoAtual = await _context.Agendamentos.CountAsync(a => a.IdcLocal == idcLocal);
                if (ocupacaoAtual >= local.QuantidadeMaxVeiculo)
                {
                    throw new ConflictException("Local já está ocupado");
                }
            }

            agendamento.IdcLocal = local.IdcLocal;
            agendamento.SituacaoAgendamento = (int)SituacaoAgendamento.Aguardando;

            await _context.SaveChangesAsync();
        }


        public async Task IniciarAtendimento(long idcAgendamento)
        {
            var agendamento = await _context.Agendamentos.FindAsync(idcAgendamento);
            if (agendamento == null)
            {
                throw new NotFoundException("Agendamento não encontrado");
            }

            if (agendamento.SituacaoAgendamento != (int)SituacaoAgendamento.Aguardando)
            {
                throw new InvalidOperationException("Agendamento não está na situação correta para iniciar atendimento (Aguardando)");
            }

            if (!agendamento.IdcLocal.HasValue)
            {
                throw new InvalidOperationException("Agendamento não possui local definido");
            }

            var local = await _context.Locais.AsNoTracking().FirstOrDefaultAsync(l => l.IdcLocal == agendamento.IdcLocal);
            if (local == null)
            {
                throw new NotFoundException("Local do agendamento não encontrado");
            }

            var tipoLocal = await _context.TiposLocais.AsNoTracking().FirstOrDefaultAsync(l => l.IdcTipoLocal == local.IdcTipoLocal);
            if (tipoLocal == null)
            {
                throw new NotFoundException("Tipo do local não encontrado");
            }

            if (tipoLocal.IdcTipoOperacao != (int)LocaisTipoOperacaoEnum.Interno)
            {
                var agendamentoNoLocal = _context.Agendamentos
                .Where(a => a.IdcLocal == agendamento.IdcLocal && a.SituacaoAgendamento == (int)SituacaoAgendamento.EmAtendimento)
                .Count();

                if (agendamentoNoLocal > 0)
                {
                    throw new ConflictException("Já existe um agendamento em atendimento neste local");
                }
            }

            agendamento.SituacaoAgendamento = (int)SituacaoAgendamento.EmAtendimento;
            agendamento.DataInicioAtendimento = DateTime.Now;
            await _context.Ordens.Where(o => o.IdcAgendamento == idcAgendamento)
                .ExecuteUpdateAsync(s => s.SetProperty(o => o.Status, (int)StatusOrdem.EmExecucao));

            var movimentacaoLocal = await _context.MovimentacoesLocais.Where(mv =>
                mv.IdcMovAgd == idcAgendamento && mv.IdcLocal == agendamento.IdcLocal
                && mv.IdcSituacaoAtividade == (int)SituacaoAtividadeMovimentacaoAgendamento.Criada).FirstOrDefaultAsync();

            if (movimentacaoLocal == null)
            {
                throw new ArgumentException("Movimentação Local não encontrada.");
            }
            else
            {
                movimentacaoLocal.IdcSituacaoAtividade = (int)SituacaoAtividadeMovimentacaoAgendamento.Executando;
            }

            await _context.SaveChangesAsync();
        }

        // atendimento do box é um pouco diferente do atendimento normal
        public async Task IniciarAtendimentoBox(long idcAgendamento)
        {
            var agendamento = await _context.Agendamentos.FindAsync(idcAgendamento);
            if (agendamento == null)
            {
                throw new NotFoundException("Agendamento não encontrado");
            }

            if (agendamento.SituacaoAgendamento != (int)SituacaoAgendamento.Aguardando)
            {
                throw new InvalidOperationException("Agendamento precisa estar 'Aguardando' para iniciar atendimento.");
            }

            if (!agendamento.IdcLocal.HasValue)
            {
                throw new InvalidOperationException("Agendamento não possui local definido para iniciar o atendimento.");
            }

            var local = await _context.Locais.AsNoTracking().FirstOrDefaultAsync(l => l.IdcLocal == agendamento.IdcLocal);
            if (local == null)
            {
                throw new NotFoundException("Local do agendamento não encontrado");
            }

            var agendamentosEmAtendimentoNoLocal = await _context.Agendamentos
                .CountAsync(a => a.IdcLocal == agendamento.IdcLocal && a.SituacaoAgendamento == (int)SituacaoAgendamento.EmAtendimento);

            if (agendamentosEmAtendimentoNoLocal >= local.QuantidadeMaxVeiculo)
            {
                throw new ConflictException($"O local '{local.NomeLocal}' já atingiu sua capacidade máxima de {local.QuantidadeMaxVeiculo} veículos em atendimento.");
            }

            agendamento.SituacaoAgendamento = (int)SituacaoAgendamento.EmAtendimento;
            agendamento.DataInicioAtendimento = DateTime.Now;
            await _context.Ordens.Where(o => o.IdcAgendamento == idcAgendamento)
                .ExecuteUpdateAsync(s => s.SetProperty(o => o.Status, (int)StatusOrdem.EmExecucao));

            var movimentacaoLocal = await _context.MovimentacoesLocais.FirstOrDefaultAsync(mv =>
                mv.IdcMovAgd == idcAgendamento && mv.IdcLocal == agendamento.IdcLocal
                && mv.IdcSituacaoAtividade == (int)SituacaoAtividadeMovimentacaoAgendamento.Criada);

            if (movimentacaoLocal != null)
            {
                movimentacaoLocal.IdcSituacaoAtividade = (int)SituacaoAtividadeMovimentacaoAgendamento.Executando;
            }
            else
            {
                throw new NotFoundException("Movimentação Local 'Criada' não encontrada para iniciar o atendimento.");
            }

            await _context.SaveChangesAsync();
        }


        public async Task FinalizarAtendimento(long idcAgendamento, int valor, string observacao, int? idcChecklist = null)
        {
            var agendamento = await _context.Agendamentos.FindAsync(idcAgendamento);

            if (agendamento == null)
            {
                throw new NotFoundException("Agendamento não encontrado");
            }

            if (agendamento.SituacaoAgendamento != (int)SituacaoAgendamento.EmAtendimento)
            {
                throw new InvalidOperationException("Agendamento não está na situação correta para finalizar atendimento (Em Atendimento)");
            }

            if (!agendamento.IdcLocal.HasValue)
            {
                throw new InvalidOperationException("Agendamento não possui local definido");
            }

            var movimentacaoLocal = await _context.MovimentacoesLocais.Where(mv =>
                mv.IdcMovAgd == idcAgendamento && mv.IdcLocal == agendamento.IdcLocal
                && mv.IdcSituacaoAtividade == (int)SituacaoAtividadeMovimentacaoAgendamento.Executando).FirstOrDefaultAsync();

            if (movimentacaoLocal == null)
            {
                throw new NotFoundException("Movimentação local não encontrada.");
            }

            // não finaliza a checklist pois o trigger já faz isso
            movimentacaoLocal.IdcSituacaoAtividade = (int)SituacaoAtividadeMovimentacaoAgendamento.Finalizada;
            movimentacaoLocal.Valor = valor;
            movimentacaoLocal.ObsAtv = observacao;
            movimentacaoLocal.DataHoraFim = DateTime.Now;

            // coloca checklist caso passado e validado
            movimentacaoLocal.IdcMovChecklist = idcChecklist;

            await _context.SaveChangesAsync();

            //await AgendamentoSaida(agendamento.IdcAgendamento);
        }

        public async Task<MovimentacaoLocal?> BuscarMovimentacaoAgendamento(long idcAgendamento, long idcLocal, long idcSituacaoMovimentacao)
        {
            return await _context.MovimentacoesLocais
                .Where(m => m.IdcMovAgd == idcAgendamento && m.IdcLocal == idcLocal &&
                        m.IdcSituacaoAtividade == idcSituacaoMovimentacao).FirstOrDefaultAsync();
        }

        public async Task ValidarAgendamento(Agendamento agendamento)
        {
            if (agendamento.Data < DateTime.Now)
                throw new BadRequestException("A data do agendamento não pode ser no passado.");

            if (agendamento.IdcVeiculo == null)
                throw new ConflictException("Agendamento precisa ter um veículo.");

            /*if (agendamento.IdcMotorista == null)
                throw new ConflictException("Agendamento precisa ter um motorista.");*/

            if (agendamento.IdcRota == null)
                throw new ConflictException("Agendamento precisa ter uma rota.");

            /*
            var veiculo = await _context.Veiculos.AsNoTracking().Where(x => x.IdcVeiculo == agendamento.IdcVeiculo).FirstOrDefaultAsync();
            if (veiculo == null) {
                throw new BadRequestException("ID de Veículo inválido");
            }
            var modeloVeiculo = await _context.ModelosVeiculo.AsNoTracking().Where(x => x.IdcModeloVeiculo == veiculo.IdcModeloVeiculo).FirstOrDefaultAsync();
            */

            var temConflitoVeiculo = await _context.Agendamentos
                .AsNoTracking()
                .CountAsync(x => x.IdcVeiculo == agendamento.IdcVeiculo &&
                                 x.IdcAgendamento != agendamento.IdcAgendamento &&
                                 x.SituacaoAgendamento != (int)SituacaoAgendamento.Finalizado &&
                                 x.SituacaoAgendamento != (int)SituacaoAgendamento.Cancelado &&
                                 x.IdcSite == agendamento.IdcSite &&
                                 x.Data < agendamento.Data.AddHours(1) &&
                                 x.Data.AddHours(1) > agendamento.Data);

            if (temConflitoVeiculo != 0)
                throw new ConflictException("Veículo já possui agendamento conflitante neste intervalo de horário.");

            var site = await _context.Sites.AsNoTracking().FirstOrDefaultAsync(s => s.IdcSite == agendamento.IdcSite);
            if (site == null) throw new NotFoundException("Site não encontrado.");

            var horaAgendamento = agendamento.Data.TimeOfDay;
            if (TimeSpan.TryParse(site.HoraInicioOperacao, out var inicioOp) && TimeSpan.TryParse(site.HoraFimOperacao, out var fimOp))
            {
                if (horaAgendamento <= inicioOp || horaAgendamento >= fimOp)
                    throw new ConflictException($"Agendamento fora do horário de operação: {site.HoraInicioOperacao} às {site.HoraFimOperacao}");
            }
            if (TimeSpan.TryParse(site.HoraInicioAlmoco, out var inicioAlmoco) && TimeSpan.TryParse(site.HoraFimAlmoco, out var fimAlmoco))
            {
                if (horaAgendamento >= inicioAlmoco && horaAgendamento <= fimAlmoco)
                    throw new ConflictException($"Agendamento não pode ser feito no horário de almoço: {site.HoraInicioAlmoco} às {site.HoraFimAlmoco}");
            }
        }

        private IQueryable<Agendamento> ConstruirQueryFiltrada(long idcSite, FiltroAgendamentoDTO filtro)
        {
            var query = _context.Agendamentos.Where(a => a.IdcSite == idcSite);

            if (!filtro.IncluirFinalizados)
            {
                query = query.Where(a => a.SituacaoAgendamento != (int)SituacaoAgendamento.Finalizado &&
                                         a.SituacaoAgendamento != (int)SituacaoAgendamento.Cancelado);
            }
            if (filtro.IdcTransportadora.HasValue)
            {
                query = query.Where(a => a.IdcTransportadora == filtro.IdcTransportadora.Value);
            }
            if (filtro.SituacaoAgendamento.HasValue)
            {
                query = query.Where(a => a.SituacaoAgendamento == filtro.SituacaoAgendamento.Value);
            }
            if (filtro.IdcLocal.HasValue)
            {
                query = query.Where(a => a.IdcLocal == filtro.IdcLocal.Value);
            }
            if (filtro.ApenasSemLocal)
            {
                query = query.Where(a => a.IdcLocal == null && a.SituacaoAgendamento == (int)SituacaoAgendamento.Aguardando);
            }
            if (filtro.IntervaloMinutos.HasValue)
            {
                var agora = DateTime.Now;
                var inicio = agora.AddMinutes(-filtro.IntervaloMinutos.Value);
                var fim = agora.AddMinutes(filtro.IntervaloMinutos.Value);
                query = query.Where(x => x.Data >= inicio && x.Data <= fim);
            }
            return query;
        }

        public Expression<Func<Agendamento, AgendamentoResponse>> MapToResponseExpression(
            bool includeMotorista = false,
            bool includeRota = false,
            bool includeLocal = false,
            bool includeVeiculo = false,
            bool includeOrdens = false,
            bool includeFluxoOperacao = false
        )
        {
            return a => new AgendamentoResponse
            {
                IdcAgendamento = a.IdcAgendamento,
                CodigoAgendamento = a.CodigoAgendamento ?? string.Empty,
                IdcSite = a.IdcSite,
                Data = a.Data,
                nrosltmp = a.nrosltmp,
                IdcTransportadora = a.IdcTransportadora,
                Observacao = a.Observacao,
                IdcVeiculo = a.IdcVeiculo,
                IdcMotorista = a.IdcMotorista,
                DataChegada = a.DataChegada,
                DataInicioAtendimento = a.DataInicioAtendimento,
                DataSaida = a.DataSaida,
                SituacaoAgendamento = a.SituacaoAgendamento,
                IdcRota = a.IdcRota,
                IdcTipoPedido = a.IdcTipoPedido,
                IdcLocal = a.IdcLocal,
                IdcFluxoOperacao = a.IdcFluxoOperacao,
                SituacaoWms = a.SituacaoWms,
                Motorista = includeMotorista ? a.Motorista : null,
                Veiculo = includeVeiculo && a.Veiculo != null ? new VeiculoResponseDTO
                {
                    IdcVeiculo = a.Veiculo.IdcVeiculo,
                    PlacaVeiculo = a.Veiculo.PlacaVeiculo,
                    Cor = a.Veiculo.Cor,
                    AnoFabricacao = a.Veiculo.AnoFabricacao,
                    AnoModelo = a.Veiculo.AnoModelo,
                    PesoTara = a.Veiculo.PesoTara,
                    SiglaUF = a.Veiculo.SiglaUF,

                    NomeTipoVeiculo = a.Veiculo.TipoVeiculo != null ? a.Veiculo.TipoVeiculo.NomeTipoVeiculo : null,
                    NomeModeloVeiculo = a.Veiculo.ModeloVeiculo != null ? a.Veiculo.ModeloVeiculo.NomeModeloVeiculo : null
                } : null,
                Rota = includeRota ? a.Rota : null,
                FluxoOperacao = includeFluxoOperacao && a.FluxoOperacao != null ? new FluxoOperacao
                {
                    IdcFluxoOperacao = a.FluxoOperacao.IdcFluxoOperacao,
                    NomeFluxoOperacao = a.FluxoOperacao.NomeFluxoOperacao,
                    IdcEmpresa = a.FluxoOperacao.IdcEmpresa,

                    Servicos = a.FluxoOperacao.Servicos.Select(s => new ServicosFluxoOperacao
                    {
                        IdcFluxoOperacaoServico = s.IdcFluxoOperacaoServico,
                        IdcFluxoOperacao = s.IdcFluxoOperacao,
                        IdcTipoLocal = s.IdcTipoLocal,
                        NumeroSequenciaOperacao = s.NumeroSequenciaOperacao,
                        IdcChecklist = s.IdcChecklist
                    }).ToList()
                } : null,
                Local = includeLocal && a.IdcLocal.HasValue ? new LocalResponseDTO
                {
                    IdcLocal = a.Local!.IdcLocal,
                    CodigoLocal = a.Local.CodigoLocal,
                    NomeLocal = a.Local.NomeLocal,
                    IdcTipoLocal = a.Local.IdcTipoLocal
                } : null,



                Ordens = includeOrdens && a.Ordens != null ? a.Ordens.AsQueryable().Select(MapToResponseDTOExpression()).ToList() : null
            };
        }
    }
}
