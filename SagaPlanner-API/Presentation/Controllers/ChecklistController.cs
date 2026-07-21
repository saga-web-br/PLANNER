using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using SagaPlanner_API.Infrastructure.Repository;
using SagaPlanner_API.Application.Services;
using SagaPlanner_API.Domain.Entities;
using SagaPlanner_API.Application.DTOs.Checklist.Requests;
using SagaPlanner_API.Application.DTOs.Checklist.Responses;
using Microsoft.EntityFrameworkCore;
using SagaPlanner_API.Infrastructure.Data;

namespace SagaPlanner_API.Presentation.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ChecklistController : ControllerBase
    {
        private readonly ChecklistRepository _repository;
        private readonly JsonLocalizationService _localizer;
        private readonly UsuarioRepository _usuarioRepository;
        private readonly AppDbContext _context;
        public ChecklistController(ChecklistRepository repository, JsonLocalizationService localizer, UsuarioRepository usuarioRepository, AppDbContext context)
        {
            _repository = repository;
            _localizer = localizer;
            _usuarioRepository = usuarioRepository;
            _context = context;
        }
        private static int? TryGetUserId(ClaimsPrincipal user)
        {
            var c = user.FindFirst("IdcUsuario")
                   ?? user.FindFirst("idUsuario")
                   ?? user.FindFirst(ClaimTypes.NameIdentifier)
                   ?? user.FindFirst("sub");

            return int.TryParse(c?.Value, out var id) ? id : (int?)null;
        }

        [HttpGet("listar-checklists")]
        [Authorize]
        public async Task<IActionResult> GetAll(
            int idcEmpresa, int pageNumber, int pageSize, string orderBy, bool ascendente)
        {
            var page = await _repository.GetAll(idcEmpresa, pageNumber, pageSize, orderBy, ascendente);
            return Ok(page);
        }
        [HttpGet("listar-checklist/{id:int}")]
        [Authorize]
        public async Task<IActionResult> GetById(int id)
        {
            var entity = await _repository.GetById(id);
            if (entity == null) return NotFound();
            return Ok(entity);
        }

        [HttpGet("detalhes-completos/{id:int}")]
        [Authorize]
        public async Task<IActionResult> GetChecklistCompleto(int id)
        {
            var checklistCompleto = await _repository.GetChecklistDetalhadoByIdAsync(id);

            if (checklistCompleto == null)
                return NotFound(new { message = "Checklist não encontrado" });

            return Ok(checklistCompleto);
        }

        [Authorize]
        [HttpPost("cadastrar-checklist")]
        public async Task<IActionResult> Create([FromBody] ChecklistCreateDTO dto)
        {
            var idUsuario = TryGetUserId(User);
            if (idUsuario is null)
                return Unauthorized("Usuário não autenticado ou claim de id ausente.");
            var existe = await _context.Usuarios.AnyAsync(u => u.IdcUsuario == idUsuario.Value);
            if (!existe)
                return BadRequest($"Usuário {idUsuario} não existe em SAG_CADUSR.");

            var entity = new Checklist
            {
                IdcEmpresa = dto.IdcEmpresa,
                NomChkLst = dto.NomChkLst,
                BolRespostaObrigatoria = dto.BolRspObr,
                MaxPontos = dto.MaxPontos
            };

            var criado = await _repository.Create(entity, idUsuario.Value);

            return CreatedAtAction(nameof(GetById),
                new { id = criado.IdcChkLst },
                new ChecklistResponseDTO
                {
                    IdcChkLst = criado.IdcChkLst,
                    IdcEmp = criado.IdcEmpresa,
                    NomChkLst = criado.NomChkLst,
                    DatCri = criado.DataCriacao,
                    IdcUsrCri = criado.IdcUsuarioCriacao,
                    BolRspObr = criado.BolRespostaObrigatoria,
                    MaxPontos = criado.MaxPontos ?? 0
                });
        }
        [HttpPut("atualizar-checklist/{id:int}")]
        [Authorize]
        public async Task<IActionResult> Update(int id, [FromBody] ChecklistUpdateDTO dto)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            var dados = new Checklist
            {
                NomChkLst = dto.NomChkLst,
                BolRespostaObrigatoria = dto.BolRspObr,
                MaxPontos = dto.MaxPontos
            };

            await _repository.AtualizarChecklist(id, dados);
            return Ok(new { message = _localizer["ChecklistAtualizado"] });
        }
        [HttpDelete("deletar-checklist/{id:int}")]
        [Authorize]
        public async Task<IActionResult> Delete(int id)
        {
            var ok = await _repository.Delete(id);
            if (!ok) return NotFound();
            return Ok(new { message = _localizer["ChecklistDeletado"] });
        }
        [HttpGet("{idChecklist:int}/grupos")]
        [Authorize]
        public async Task<IActionResult> ListarGrupos(int idChecklist)
        {
            var grupos = await _repository.ObterGruposPorChecklist(idChecklist);
            return Ok(grupos);
        }
        [HttpPost("{idChecklist:int}/grupos")]
        [Authorize]
        public async Task<IActionResult> CriarGrupo(int idChecklist, [FromBody] GrupoCreateDTO dto)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            var entity = new GrupoChecklist
            {
                IdcChkLst = idChecklist,
                NumeroItemGrupo = dto.NroItmGrp,
                NomeGrupoChecklist = dto.NomGrpChkLst,
                ValorPesoGrupo = dto.ValPesoGrp
            };

            var criado = await _repository.CriarGrupo(entity);
            return Ok(new { id = criado.IdcGrpChkLst, message = _localizer["GrupoCadastrado"] });
        }
        [HttpPut("grupos/{idGrupo:int}")]
        [Authorize]
        public async Task<IActionResult> AtualizarGrupo(int idGrupo, [FromBody] GrupoUpdateDTO dto)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            var dados = new GrupoChecklist
            {
                NumeroItemGrupo = dto.NroItmGrp,
                NomeGrupoChecklist = dto.NomGrpChkLst,
                ValorPesoGrupo = dto.ValPesoGrp
            };

            await _repository.AtualizarGrupo(idGrupo, dados);
            return Ok(new { message = _localizer["GrupoAtualizado"] });
        }
        [HttpDelete("grupos/{idGrupo:int}")]
        [Authorize]
        public async Task<IActionResult> DeletarGrupo(int idGrupo)
        {
            var ok = await _repository.DeletarGrupo(idGrupo);
            if (!ok) return NotFound();
            return Ok(new { message = _localizer["GrupoDeletado"] });
        }
        [HttpGet("grupos/{idGrupo:int}/perguntas")]
        [Authorize]
        public async Task<IActionResult> ListarPerguntas(int idGrupo)
        {
            var perguntas = await _repository.ObterPerguntasPorGrupo(idGrupo);
            return Ok(perguntas);
        }
        [HttpPost("grupos/{idGrupo:int}/perguntas")]
        [Authorize]
        public async Task<IActionResult> CriarPergunta(int idGrupo, [FromBody] PerguntaCreateDTO dto)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            var entity = new PerguntaChecklist
            {
                IdcGrpChkLst = idGrupo,
                NumeroItemChecklist = dto.NroItmChkLst,
                TextoPerguntaChecklist = dto.TxtPerChkLst,
                PerguntaObrigatoria = dto.BolPerObr
            };

            var criado = await _repository.CriarPergunta(entity);
            return Ok(new { id = criado.IdcPerChkLst, message = _localizer["PerguntaCadastrada"] });
        }
        [HttpPut("perguntas/{idPergunta:int}")]
        [Authorize]
        public async Task<IActionResult> AtualizarPergunta(int idPergunta, [FromBody] PerguntaUpdateDTO dto)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            var dados = new PerguntaChecklist
            {
                NumeroItemChecklist = dto.NroItmChkLst,
                TextoPerguntaChecklist = dto.TxtPerChkLst,
                PerguntaObrigatoria = dto.BolPerObr
            };

            await _repository.AtualizarPergunta(idPergunta, dados);
            return Ok(new { message = _localizer["PerguntaAtualizada"] });
        }
        [HttpDelete("perguntas/{idPergunta:int}")]
        [Authorize]
        public async Task<IActionResult> DeletarPergunta(int idPergunta)
        {
            var ok = await _repository.DeletarPergunta(idPergunta);
            if (!ok) return NotFound();
            return Ok(new { message = _localizer["PerguntaDeletada"] });
        }
        public record CatalogoRespostaDTO(int IdcRspChkLst, string TxtRspChkLst);
        [HttpGet("respostas")]
        [Authorize]
        public async Task<IActionResult> ObterCatalogo()
        {
            var cat = await _repository.ObterCatalogoRespostas();
            var dto = cat.Select(r => new CatalogoRespostaDTO(
                r.IdcRspChkLst,
                r.TextoRespostaChecklist
            ));
            return Ok(dto);
        }
        [HttpGet("perguntas/{idPergunta:int}/opcoes")]
        [Authorize]
        public async Task<IActionResult> ObterOpcoes(int idPergunta)
        {
            try
            {
                var ops = await _repository.ObterOpcoesPorPergunta(idPergunta);
                var dto = ops.Select(o => new PerguntaOpcaoResponseDTO
                {
                    IdcRspChkLst = o.IdcRspChkLst,
                NroSeqRsp = o.NumeroSequenciaResposta,
                    BolRspDft = o.RespostaDefault,
                    VlrPontos = o.ValorPontos
                }).ToList();

                return Ok(dto);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.InnerException?.Message ?? ex.Message });
            }
        }

        [HttpPost("perguntas/{idPergunta:int}/opcoes")]
        [Authorize]
        public async Task<IActionResult> UpsertOpcoes(int idPergunta, [FromBody] PerguntaOpcoesUpsertDTO dto)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);
            await _repository.UpsertOpcoesPergunta(
                idPergunta,
                dto.Opcoes.Select(o => new RelacaoPerguntaRespostaChecklist
                {
                    IdcPerChkLst = idPergunta,
                    IdcRspChkLst = o.IdcRspChkLst,
                    NumeroSequenciaResposta = o.NroSeqRsp,
                    RespostaDefault = o.BolRspDft,
                    ValorPontos = o.VlrPontos
                })
            );
            return Ok(new { message = _localizer["OpcoesSalvas"] });
        }
        public sealed class RespostaCatalogoCreateDTO { public string TxtRspChkLst { get; set; } = ""; }
        [HttpPost("respostas")]
        [Authorize]
        public async Task<IActionResult> CriarResposta([FromBody] RespostaCatalogoCreateDTO dto)
        {
            var ent = await _repository.CriarRespostaCatalogo(dto.TxtRspChkLst);
            return Ok(new
            {
                idcRspChkLst = ent.IdcRspChkLst,
                txtRspChkLst = ent.TextoRespostaChecklist
            });
        }

        [HttpGet("agendamento/{idcAgendamento:long}")]
        public async Task<IActionResult> ChecklistsAgendamento(long idcAgendamento)
        {
            var checklists = await _repository.GetChecklistsAgendamento(idcAgendamento);
            return Ok(checklists);
        }

        [HttpGet("agendamento/{idcAgendamento:long}/cabecalhos")]
        public async Task<IActionResult> CabecalhosChecklistAgendamento(long idcAgendamento)
        {
            var cabecalhos = await _repository.GetCabecalhosChecklistAgendamento(idcAgendamento);
            return Ok(cabecalhos);
        }

        [HttpGet("movimentacao/{idcCabecalhoCheckList}/respostas")]

        public async Task<IActionResult> GetRespostasDetalhadasPorCabecalho(int idcCabecalhoCheckList)
        {
            if (idcCabecalhoCheckList <= 0)
            {
                return BadRequest("O ID do cabeçalho do checklist é inválido.");
            }

            var resultado = await _repository.GetRespostasDetalhadasPorCabecalhoAsync(idcCabecalhoCheckList);

            if (resultado == null)
            {
                return NotFound($"Nenhum checklist preenchido encontrado com o ID de cabeçalho {idcCabecalhoCheckList}.");
            }

            return Ok(resultado);
        }
    }
}
