using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SagaPlanner_API.Application.DTOs.Ordem.Requests;
using SagaPlanner_API.Application.DTOs.Ordem.Responses;
using SagaPlanner_API.Application.DTOs.Ordem.Shared;
using SagaPlanner_API.Application.Services;
using SagaPlanner_API.Infrastructure.Repository;

namespace SagaPlanner_API.Presentation.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class OrdemController : ControllerBase
    {
        private readonly OrdemService _ordemService;
        private readonly UsuarioRepository _usuarioRepository;

        public OrdemController(OrdemService ordemService, UsuarioRepository usuarioRepository)
        {
            _ordemService = ordemService;
            _usuarioRepository = usuarioRepository;
        }

        // GET
        [HttpGet]
        public async Task<ActionResult<IEnumerable<OrdemResponseDTO>>> GetOrdens([FromQuery] long idcSite, [FromQuery] FiltroOrdemDTO filtro)
        {
            var pagina = await _ordemService.ObterOrdens(idcSite, filtro);

            // Total no cabeçalho: o corpo continua sendo a lista, compatível com os consumidores atuais.
            Response.Headers["X-Total-Count"] = pagina.TotalCount.ToString();
            return Ok(pagina.Items);
        }

        /// <summary>Preenche um veículo com as ordens do filtro que cabem nos limites dele.</summary>
        [HttpPost("preencher")]
        public async Task<ActionResult<PreenchimentoOrdensResponseDTO>> PreencherOrdens([FromBody] PreenchimentoOrdensRequestDTO dto)
        {
            return Ok(await _ordemService.PreencherOrdens(dto));
        }

        [HttpGet("{idc}")]
        public async Task<ActionResult<OrdemResponseDTO>> GetOrdem(long idc)
        {
            var ordem = await _ordemService.ObterOrdemPorId(idc);
            return Ok(ordem);
        }

        // POST
        [HttpPost]
        public async Task<ActionResult<OrdemResponseDTO>> PostOrdem(OrdemCreateDTO ordemDto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var ordemCriada = await _ordemService.CriarOrdem(ordemDto);
            return CreatedAtAction(nameof(GetOrdem), new { idc = ordemCriada.IdcOrdem }, ordemCriada);
        }

        [HttpPost("porCodigo")]
        public async Task<ActionResult<OrdemResponseDTO>> PostOrdemPorCodigos(OrdemRequestCodigoDTO ordemDto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var usuario = await _usuarioRepository.ObterAtivo(User);
            if (usuario == null)
            {
                return Unauthorized(new { error = "Usuário não encontrado ou inativo." });
            }

            var ordemProcessada = await _ordemService.CriarOuAtualizarPorCodigo(ordemDto, usuario.IdcEmpresa);
            return Ok(ordemProcessada);
        }

        // PUT
        [HttpPut("{id}")]
        public async Task<IActionResult> PutOrdem(long id, OrdemUpdateDTO ordemDto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            await _ordemService.AtualizarOrdem(id, ordemDto);
            return Ok();
        }

        // DELETE
        [HttpDelete("{idc}")]
        public async Task<ActionResult> DeleteOrdem(long idc)
        {
            await _ordemService.DeletarOrdem(idc);
            return Ok();
        }
    }
}
