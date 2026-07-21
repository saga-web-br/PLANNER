using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Linq;
using System.Linq.Dynamic.Core;
using SagaPlanner_API.Infrastructure.Data;
using SagaPlanner_API.Domain.Entities;
using SagaPlanner_API.Domain.Exceptions;
using SagaPlanner_API.Application.DTOs.Checklist.Responses;
using System.Collections.Generic;
using System.Threading.Tasks;
using MyPagedResultChecklist = SagaPlanner_API.Application.DTOs.Paginacao.PagedResult<
SagaPlanner_API.Application.DTOs.Checklist.Responses.ChecklistResponseDTO>;

namespace SagaPlanner_API.Infrastructure.Repository
{
    public class ChecklistRepository
    {
        private readonly AppDbContext _context;
        public ChecklistRepository(AppDbContext context)
        {
            _context = context;
        }
        public async Task<MyPagedResultChecklist> GetAll(
            int idcEmpresa,
            int pageNumber,
            int pageSize,
            string orderBy,
            bool ascendente)
        {
            var query =
                from c in _context.Checklists
                where c.IdcEmpresa == idcEmpresa
                select new ChecklistResponseDTO
                {
                    IdcChkLst = c.IdcChkLst,
                    IdcEmp = c.IdcEmpresa,
                    NomChkLst = c.NomChkLst,
                    DatCri = c.DataCriacao,
                    IdcUsrCri = c.IdcUsuarioCriacao,
                    BolRspObr = c.BolRespostaObrigatoria,
                    MaxPontos = c.MaxPontos ?? 0,
                    QtdGrupos = _context.GruposChecklist.Count(g => g.IdcChkLst == c.IdcChkLst)
                };

            var totalCount = await query.CountAsync();

            if (!string.IsNullOrWhiteSpace(orderBy))
            {
                string sort = ascendente ? orderBy : orderBy + " descending";
                query = query.OrderBy(sort);
            }
            var items = await query
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();
            return new MyPagedResultChecklist
            {
                Items = items,
                PageNumber = pageNumber,
                PageSize = pageSize,
                TotalCount = totalCount
            };
        }
        public async Task<Checklist?> GetById(int id)
        {
            return await _context.Checklists.FindAsync(id);
        }

        public async Task<ChecklistDetalhadoResponseDTO?> GetChecklistDetalhadoByIdAsync(int idChecklist)
        {
            var checklistDto = await _context.Checklists
                .AsNoTracking()
                .Where(c => c.IdcChkLst == idChecklist)
                .Select(c => new ChecklistDetalhadoResponseDTO
                {
                    IdcChkLst = c.IdcChkLst,
                    NomChkLst = c.NomChkLst,
                    BolRspObr = c.BolRespostaObrigatoria == 1, // Convertido para bool
                    MaxPontos = c.MaxPontos ?? 0,
                    Grupos = new List<GrupoDetalhadoDTO>()
                })
                .FirstOrDefaultAsync();

            if (checklistDto == null)
            {
                return null;
            }

            var grupos = await _context.GruposChecklist
                .AsNoTracking()
                .Where(g => g.IdcChkLst == idChecklist)
                .OrderBy(g => g.NumeroItemGrupo)
                .Select(g => new GrupoDetalhadoDTO
                {
                    IdcGrpChkLst = g.IdcGrpChkLst,
                    NomeGrupoChecklist = g.NomeGrupoChecklist,
                    NumeroItemGrupo = g.NumeroItemGrupo,
                    Perguntas = new List<PerguntaDetalhadaDTO>()
                })
                .ToListAsync();

            if (!grupos.Any())
            {
                return checklistDto;
            }

            var idsDosGrupos = grupos.Select(g => g.IdcGrpChkLst).ToList();

            var perguntas = await _context.PerguntasChecklist
                .AsNoTracking()
                .Where(p => idsDosGrupos.Contains(p.IdcGrpChkLst))
                .OrderBy(p => p.NumeroItemChecklist)
                .Select(p => new
                {
                    p.IdcGrpChkLst,
                    PerguntaDto = new PerguntaDetalhadaDTO
                    {
                        IdcPerChkLst = p.IdcPerChkLst,
                        TextoPerguntaChecklist = p.TextoPerguntaChecklist,
                        PerguntaObrigatoria = p.PerguntaObrigatoria == 1, // Convertido para bool
                        NumeroItemChecklist = p.NumeroItemChecklist,
                        Opcoes = new List<OpcaoRespostaDTO>()
                    }
                })
                .ToListAsync();

            if (!perguntas.Any())
            {
                checklistDto.Grupos = grupos;
                return checklistDto;
            }

            var idsDasPerguntas = perguntas.Select(p => p.PerguntaDto.IdcPerChkLst).ToList();

            var opcoes = await (from rel in _context.RelacoesPerguntaRespostaChecklist.AsNoTracking()
                                join cat in _context.RespostasCatalogoChecklist.AsNoTracking()
                                    on rel.IdcRspChkLst equals cat.IdcRspChkLst
                                where idsDasPerguntas.Contains(rel.IdcPerChkLst)
                                orderby rel.NumeroSequenciaResposta
                                select new
                                {
                                    rel.IdcPerChkLst,
                                    OpcaoDto = new OpcaoRespostaDTO
                                    {
                                        IdcRspChkLst = rel.IdcRspChkLst,
                                        TextoResposta = cat.TextoRespostaChecklist,
                                        NroSeqRsp = rel.NumeroSequenciaResposta,
                                        BolRspDft = rel.RespostaDefault == 1, // Convertido para bool
                                        VlrPontos = rel.ValorPontos
                                    }
                                }).ToListAsync();

            var opcoesLookup = opcoes.ToLookup(o => o.IdcPerChkLst, o => o.OpcaoDto);
            var perguntasLookup = perguntas.ToLookup(p => p.IdcGrpChkLst, p => p.PerguntaDto);

            foreach (var p in perguntas)
            {
                p.PerguntaDto.Opcoes = opcoesLookup[p.PerguntaDto.IdcPerChkLst].ToList();
            }

            foreach (var g in grupos)
            {
                g.Perguntas = perguntasLookup[g.IdcGrpChkLst].ToList();
            }

            checklistDto.Grupos = grupos;

            return checklistDto;
        }

        public async Task<List<ChecklistDetalhadoResponseDTO>> GetChecklistsAgendamento(long idcAgendamento)
        {
            var idsChecklistQuery = _context.MovimentacoesLocais
                .Where(m => m.IdcMovAgd == idcAgendamento && m.IdcMovChecklist != null)
                .Select(m => m.IdcMovChecklist.Value)
                .Distinct();

            var idsChecklist = await idsChecklistQuery.ToListAsync();

            if (idsChecklist == null || !idsChecklist.Any())
            {
                return new List<ChecklistDetalhadoResponseDTO>();
            }

            // Chama o método que busca múltiplos checklists otimizadamente
            List<ChecklistDetalhadoResponseDTO> checklistsDetalhados =
                await this.GetChecklistsDetalhadosByIdsAsync(idsChecklist.ConvertAll(id => (int)id)); // Converte long para int se necessário

            return checklistsDetalhados;
        }
        public async Task<List<ChecklistDetalhadoResponseDTO>> GetChecklistsDetalhadosByIdsAsync(List<int> idsChecklist)
        {
            if (idsChecklist == null || !idsChecklist.Any())
            {
                return new List<ChecklistDetalhadoResponseDTO>();
            }

            var checklists = await _context.Checklists
                .AsNoTracking()
                .Where(c => idsChecklist.Contains(c.IdcChkLst))
                .Select(c => new ChecklistDetalhadoResponseDTO
                {
                    IdcChkLst = c.IdcChkLst,
                    NomChkLst = c.NomChkLst,
                    BolRspObr = c.BolRespostaObrigatoria == 1,
                    MaxPontos = c.MaxPontos ?? 0,
                    Grupos = new List<GrupoDetalhadoDTO>()
                })
                .ToListAsync();

            if (!checklists.Any())
            {
                return checklists;
            }

            var actualIds = checklists.Select(c => c.IdcChkLst).ToList();

            var grupos = await _context.GruposChecklist
                .AsNoTracking()
                .Where(g => actualIds.Contains(g.IdcChkLst))
                .OrderBy(g => g.IdcChkLst).ThenBy(g => g.NumeroItemGrupo)
                .Select(g => new
                {
                    g.IdcChkLst,
                    GrupoDto = new GrupoDetalhadoDTO
                    {
                        IdcGrpChkLst = g.IdcGrpChkLst,
                        NomeGrupoChecklist = g.NomeGrupoChecklist,
                        NumeroItemGrupo = g.NumeroItemGrupo,
                        Perguntas = new List<PerguntaDetalhadaDTO>()
                    }
                })
                .ToListAsync();

            if (!grupos.Any())
            {
                return checklists;
            }

            var idsDosGrupos = grupos.Select(g => g.GrupoDto.IdcGrpChkLst).ToList();

            var perguntas = await _context.PerguntasChecklist
                .AsNoTracking()
                .Where(p => idsDosGrupos.Contains(p.IdcGrpChkLst))
                .OrderBy(p => p.IdcGrpChkLst).ThenBy(p => p.NumeroItemChecklist)
                .Select(p => new
                {
                    p.IdcGrpChkLst,
                    PerguntaDto = new PerguntaDetalhadaDTO
                    {
                        IdcPerChkLst = p.IdcPerChkLst,
                        TextoPerguntaChecklist = p.TextoPerguntaChecklist,
                        PerguntaObrigatoria = p.PerguntaObrigatoria == 1,
                        NumeroItemChecklist = p.NumeroItemChecklist,
                        Opcoes = new List<OpcaoRespostaDTO>()
                    }
                })
                .ToListAsync();

            var idsDasPerguntas = perguntas.Select(p => p.PerguntaDto.IdcPerChkLst).ToList();

            var opcoes = new List<dynamic>();
            if (idsDasPerguntas.Any())
            {
                opcoes = await (from rel in _context.RelacoesPerguntaRespostaChecklist.AsNoTracking()
                                join cat in _context.RespostasCatalogoChecklist.AsNoTracking()
                                    on rel.IdcRspChkLst equals cat.IdcRspChkLst
                                where idsDasPerguntas.Contains(rel.IdcPerChkLst)
                                orderby rel.IdcPerChkLst, rel.NumeroSequenciaResposta
                                select new
                                {
                                    rel.IdcPerChkLst,
                                    OpcaoDto = new OpcaoRespostaDTO
                                    {
                                        IdcRspChkLst = rel.IdcRspChkLst,
                                        TextoResposta = cat.TextoRespostaChecklist,
                                        NroSeqRsp = rel.NumeroSequenciaResposta,
                                        BolRspDft = rel.RespostaDefault == 1,
                                        VlrPontos = rel.ValorPontos
                                    }
                                }).ToListAsync<dynamic>();
            }

            var opcoesLookup = opcoes.ToLookup(o => (int)o.IdcPerChkLst, o => (OpcaoRespostaDTO)o.OpcaoDto);
            var perguntasLookup = perguntas.ToLookup(p => p.IdcGrpChkLst, p => p.PerguntaDto);
            var gruposLookup = grupos.ToLookup(g => g.IdcChkLst, g => g.GrupoDto);

            foreach (var p in perguntas)
            {
                p.PerguntaDto.Opcoes = opcoesLookup[p.PerguntaDto.IdcPerChkLst].ToList();
            }
            foreach (var g in grupos)
            {
                g.GrupoDto.Perguntas = perguntasLookup[g.GrupoDto.IdcGrpChkLst].ToList();
            }
            foreach (var c in checklists)
            {
                c.Grupos = gruposLookup[c.IdcChkLst].ToList();
            }

            return checklists;
        }


        public async Task<Checklist> Create(Checklist entity, int idUsuarioCriador)
        {
            entity.IdcUsuarioCriacao = idUsuarioCriador;
            entity.DataCriacao = System.DateTime.Now;
            _context.Checklists.Add(entity);
            await _context.SaveChangesAsync();
            return entity;
        }
        public async Task AtualizarChecklist(int id, Checklist dados)
        {
            var existente = await GetById(id);
            if (existente == null)
                throw new NoContentException();

            existente.NomChkLst = dados.NomChkLst;
            existente.BolRespostaObrigatoria = dados.BolRespostaObrigatoria;
            existente.MaxPontos = dados.MaxPontos;
            await _context.SaveChangesAsync();
        }

        public async Task<bool> Delete(int id)
        {
            var checklist = await _context.Checklists.FindAsync(id);
            if (checklist == null)
                return false;

            // Deleção em cascata manual (se não configurada no banco)
            var gruposParaDeletar = _context.GruposChecklist.Where(g => g.IdcChkLst == id);
            foreach (var grupo in gruposParaDeletar)
            {
                await DeletarGrupo(grupo.IdcGrpChkLst); // Reutiliza a lógica de deleção de grupo
            }
            //Após deletar os filhos, deleta o checklist
            _context.Checklists.Remove(checklist);
            await _context.SaveChangesAsync();
            return true;
        }
        public async Task<IEnumerable<GrupoChecklist>> ObterGruposPorChecklist(int idcChecklist)
        {
            return await _context.GruposChecklist
                .Where(g => g.IdcChkLst == idcChecklist)
                .OrderBy(g => g.NumeroItemGrupo)
                .ToListAsync();
        }
        public async Task<GrupoChecklist?> ObterGrupoPorId(int idcGrupo)
        {
            return await _context.GruposChecklist.FindAsync(idcGrupo);
        }
        public async Task<GrupoChecklist> CriarGrupo(GrupoChecklist grupo)
        {
            _context.GruposChecklist.Add(grupo);
            await _context.SaveChangesAsync();
            return grupo;
        }
        public async Task AtualizarGrupo(int idcGrupo, GrupoChecklist dados)
        {
            var existente = await _context.GruposChecklist.FindAsync(idcGrupo);
            if (existente == null)
                throw new NoContentException();
            existente.NumeroItemGrupo = dados.NumeroItemGrupo;
            existente.NomeGrupoChecklist = dados.NomeGrupoChecklist;
            existente.ValorPesoGrupo = dados.ValorPesoGrupo;
            await _context.SaveChangesAsync();
        }
        public async Task<bool> DeletarGrupo(int idcGrupo)
        {
            var grupo = await _context.GruposChecklist.FindAsync(idcGrupo);
            if (grupo == null) return false;

            var perguntasParaDeletar = _context.PerguntasChecklist.Where(p => p.IdcGrpChkLst == idcGrupo);
            foreach (var pergunta in perguntasParaDeletar)
            {
                await DeletarPergunta(pergunta.IdcPerChkLst); // Reutiliza a lógica de deleção de pergunta
            }

            _context.GruposChecklist.Remove(grupo);
            await _context.SaveChangesAsync();
            return true;
        }
        public async Task<IEnumerable<PerguntaChecklist>> ObterPerguntasPorGrupo(int idcGrupo)
        {
            return await _context.PerguntasChecklist
                .Where(p => p.IdcGrpChkLst == idcGrupo)
                .OrderBy(p => p.NumeroItemChecklist)
                .ToListAsync();
        }
        public async Task<PerguntaChecklist?> ObterPerguntaPorId(int idcPergunta)
        {
            return await _context.PerguntasChecklist.FindAsync(idcPergunta);
        }
        public async Task<PerguntaChecklist> CriarPergunta(PerguntaChecklist pergunta)
        {
            _context.PerguntasChecklist.Add(pergunta);
            await _context.SaveChangesAsync();
            return pergunta;
        }
        public async Task AtualizarPergunta(int idcPergunta, PerguntaChecklist dados)
        {
            var existente = await _context.PerguntasChecklist.FindAsync(idcPergunta);
            if (existente == null)
                throw new NoContentException();
            existente.NumeroItemChecklist = dados.NumeroItemChecklist;
            existente.TextoPerguntaChecklist = dados.TextoPerguntaChecklist;
            existente.PerguntaObrigatoria = dados.PerguntaObrigatoria;
            await _context.SaveChangesAsync();
        }
        public async Task<bool> DeletarPergunta(int idcPergunta)
        {
            var pergunta = await _context.PerguntasChecklist.FindAsync(idcPergunta);
            if (pergunta == null) return false;

            var opcoes = _context.RelacoesPerguntaRespostaChecklist
                .Where(o => o.IdcPerChkLst == idcPergunta);
            _context.RelacoesPerguntaRespostaChecklist.RemoveRange(opcoes);

            _context.PerguntasChecklist.Remove(pergunta);
            await _context.SaveChangesAsync();
            return true;
        }
        public async Task<IEnumerable<RespostaCatalogoChecklist>> ObterCatalogoRespostas()
        {
            return await _context.RespostasCatalogoChecklist
                .OrderBy(r => r.IdcRspChkLst)
                .ToListAsync();
        }
        public async Task<IEnumerable<RelacaoPerguntaRespostaChecklist>> ObterOpcoesPorPergunta(int idcPergunta)
        {
            return await _context.RelacoesPerguntaRespostaChecklist
                .Where(o => o.IdcPerChkLst == idcPergunta)
                .OrderBy(o => o.NumeroSequenciaResposta)
                .ToListAsync();
        }
        public async Task<RespostaCatalogoChecklist> CriarRespostaCatalogo(string texto)
        {
            if (string.IsNullOrWhiteSpace(texto))
                throw new System.ArgumentException("Texto da resposta é obrigatório.", nameof(texto));

            var ent = new RespostaCatalogoChecklist { TextoRespostaChecklist = texto.Trim() };

            var jaExiste = await _context.RespostasCatalogoChecklist
                .AnyAsync(r => r.TextoRespostaChecklist.ToUpper() == ent.TextoRespostaChecklist.ToUpper());

            if (jaExiste)
                throw new System.InvalidOperationException("Já existe uma resposta no catálogo com este texto.");

            _context.RespostasCatalogoChecklist.Add(ent);
            await _context.SaveChangesAsync();
            return ent;
        }
        public async Task UpsertOpcoesPergunta(
            int idcPergunta,
            IEnumerable<RelacaoPerguntaRespostaChecklist> novasOpcoes)
        {
            using var tx = await _context.Database.BeginTransactionAsync();
            try
            {
                var antigas = _context.RelacoesPerguntaRespostaChecklist
                   .Where(o => o.IdcPerChkLst == idcPergunta);
                if (await antigas.AnyAsync())
                {
                    _context.RelacoesPerguntaRespostaChecklist.RemoveRange(antigas);
                }

                foreach (var o in novasOpcoes)
                {
                    o.IdcPerChkLst = idcPergunta; // Garante a FK
                    o.IdcRelPerRspChkLst = 0; // Garante que será inserido
                }
                await _context.RelacoesPerguntaRespostaChecklist.AddRangeAsync(novasOpcoes);

                await _context.SaveChangesAsync();
                await tx.CommitAsync();
            }
            catch
            {
                await tx.RollbackAsync();
                throw; // Re-throw a exceção original
            }
        }

        public async Task<MovimentacaoCabecalhoCheckList> CriarCabecalhoMovimentacao(MovimentacaoCabecalhoCheckList cabecalho)
        {
            _context.MovimentacoesCabecalhoCheckList.Add(cabecalho);
            await _context.SaveChangesAsync();
            return cabecalho;
        }

        public async Task<RelacaoMovimentacaoRespostaChecklist> CriarRespostaMovimentacao(RelacaoMovimentacaoRespostaChecklist resposta)
        {
            _context.RelacoesMovimentacaoRespostaChecklist.Add(resposta);
            await _context.SaveChangesAsync();
            return resposta;
        }

        public async Task<RelacaoPerguntaRespostaChecklist?> ObterOpcaoPorId(int idcRelacao)
        {
            return await _context.RelacoesPerguntaRespostaChecklist
                .FirstOrDefaultAsync(r => r.IdcRelPerRspChkLst == idcRelacao);
        }

        public async Task<RelacaoPerguntaRespostaChecklist?> ObterRelacaoPorPerguntaEOpcao(int idcPergunta, int idcOpcaoResposta)
        {
            return await _context.RelacoesPerguntaRespostaChecklist
                .AsNoTracking()
                .FirstOrDefaultAsync(r => r.IdcPerChkLst == idcPergunta && r.IdcRspChkLst == idcOpcaoResposta);
        }

        public async Task<DadosRespostaChecklist?> ObterDadosResposta(int idcRelacao)
        {
            var dados = await (from rel in _context.RelacoesPerguntaRespostaChecklist
                               join pergunta in _context.PerguntasChecklist on rel.IdcPerChkLst equals pergunta.IdcPerChkLst
                               join resposta in _context.RespostasCatalogoChecklist on rel.IdcRspChkLst equals resposta.IdcRspChkLst
                               where rel.IdcRelPerRspChkLst == idcRelacao
                               select new DadosRespostaChecklist
                               {
                                   IdcPergunta = pergunta.IdcPerChkLst,
                                   TextoPergunta = pergunta.TextoPerguntaChecklist,
                                   TextoResposta = resposta.TextoRespostaChecklist,
                                   Pontos = rel.ValorPontos
                               }).FirstOrDefaultAsync();

            return dados;
        }

        public async Task<List<CabecalhoMovimentacaoChecklistResponseDTO>> GetCabecalhosChecklistAgendamento(long idcAgendamento)
        {
            var cabecalhos = await (
                from ml in _context.MovimentacoesLocais

                join mc in _context.MovimentacoesCabecalhoCheckList on ml.IdcMovChecklist equals mc.IdcCabecalhoCheckList

                join c in _context.Checklists on mc.IdcChecklist equals c.IdcChkLst

                where ml.IdcMovAgd == idcAgendamento && ml.IdcMovChecklist != null

                select new CabecalhoMovimentacaoChecklistResponseDTO
                {
                    IdcCabecalhoCheckList = mc.IdcCabecalhoCheckList,
                    IdcChecklist = mc.IdcChecklist,
                    NomChkLst = c.NomChkLst ?? "",
                    IdcSituacaoCheckList = mc.IdcSituacaoCheckList,
                    IdcLocalAtividade = mc.IdcLocalAtividade, 
                    IdcUsuario = mc.IdcUsuario,
                    IdcUsuarioCriacao = c.IdcUsuarioCriacao, 
                    DataLancamento = mc.DataLancamento,
                    TextoObservacao = mc.TextoObservacao ?? "",
                    NumeroPeso = mc.NumeroPeso
                }).ToListAsync();

            return cabecalhos;
        }

        public async Task<ChecklistRespondidoDetalhadoDTO?> GetRespostasDetalhadasPorCabecalhoAsync(int idcCabecalhoCheckList)
        {
            var cabecalho = await _context.MovimentacoesCabecalhoCheckList
                .AsNoTracking()
                .FirstOrDefaultAsync(mc => mc.IdcCabecalhoCheckList == idcCabecalhoCheckList);

            if (cabecalho == null)
            {
                return null;
            }

            var estruturaBase = await GetChecklistDetalhadoByIdAsync(cabecalho.IdcChecklist);
            if (estruturaBase == null)
            {
                throw new NotFoundException($"O template de checklist (ID: {cabecalho.IdcChecklist}) associado a esta movimentação não foi encontrado.");
            }

            var respostasSalvas = await (
                from respMov in _context.RelacoesMovimentacaoRespostaChecklist
                join rel in _context.RelacoesPerguntaRespostaChecklist on respMov.IdcPerguntaRespostaChecklist equals rel.IdcRelPerRspChkLst
                join respostaCat in _context.RespostasCatalogoChecklist on rel.IdcRspChkLst equals respostaCat.IdcRspChkLst
                where respMov.IdcCabecalhoCheckList == idcCabecalhoCheckList
                select new
                {
                    IdcPerChkLst = rel.IdcPerChkLst, 
                    IdcRespostaEscolhida = rel.IdcRspChkLst,
                    TextoRespostaEscolhida = respostaCat.TextoRespostaChecklist,
                    PontosObtidos = rel.ValorPontos,
                    ObservacaoDaResposta = respMov.TextoObservacao
                }
            ).ToListAsync();

            var respostasLookup = respostasSalvas.ToDictionary(r => r.IdcPerChkLst);

            var resultadoFinal = new ChecklistRespondidoDetalhadoDTO
            {
                IdcCabecalhoCheckList = cabecalho.IdcCabecalhoCheckList,
                IdcChecklist = cabecalho.IdcChecklist,
                NomChkLst = estruturaBase.NomChkLst,
                DataLancamento = cabecalho.DataLancamento,
                IdcUsuario = cabecalho.IdcUsuario,
                TextoObservacaoGeral = cabecalho.TextoObservacao
            };

            foreach (var grupoBase in estruturaBase.Grupos)
            {
                var grupoRespondido = new GrupoRespondidoDTO
                {
                    IdcGrpChkLst = grupoBase.IdcGrpChkLst,
                    NomeGrupoChecklist = grupoBase.NomeGrupoChecklist,
                    NumeroItemGrupo = grupoBase.NumeroItemGrupo
                };

                foreach (var perguntaBase in grupoBase.Perguntas)
                {
                    var perguntaRespondida = new PerguntaRespondidaDTO
                    {
                        IdcPerChkLst = perguntaBase.IdcPerChkLst,
                        TextoPerguntaChecklist = perguntaBase.TextoPerguntaChecklist,
                        NumeroItemChecklist = perguntaBase.NumeroItemChecklist,
                        PerguntaObrigatoria = perguntaBase.PerguntaObrigatoria,
                    };

                    if (respostasLookup.TryGetValue(perguntaBase.IdcPerChkLst, out var respostaSalva))
                    {
                        perguntaRespondida.IdcRespostaEscolhida = respostaSalva.IdcRespostaEscolhida;
                        perguntaRespondida.TextoRespostaEscolhida = respostaSalva.TextoRespostaEscolhida;
                        perguntaRespondida.PontosObtidos = respostaSalva.PontosObtidos;
                        perguntaRespondida.ObservacaoDaResposta = respostaSalva.ObservacaoDaResposta;
                    }

                    grupoRespondido.Perguntas.Add(perguntaRespondida);
                }
                resultadoFinal.Grupos.Add(grupoRespondido);
            }

            return resultadoFinal;
        }
    }

    

    public class DadosRespostaChecklist
    {
        public int IdcPergunta { get; set; }
        public string TextoPergunta { get; set; } = "";
        public string TextoResposta { get; set; } = "";
        public int Pontos { get; set; }
    }
}
