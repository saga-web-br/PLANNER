using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SagaPlanner_API.Application.DTOs.Site.Requests;
using SagaPlanner_API.Application.Services;
using SagaPlanner_API.Infrastructure.Repository;

namespace SagaPlanner_API.Presentation.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class SiteController : ControllerBase
    {
        private readonly SiteRepository _siteRepository;
        private readonly JsonLocalizationService _localizer;

        public SiteController(SiteRepository siteRepository, JsonLocalizationService localizer)
        {
            _siteRepository = siteRepository;
            _localizer = localizer;
        }

        [HttpGet]
        public async Task<IActionResult> GetSites()
        {
            var sites = await _siteRepository.GetAll();
            return Ok(sites);
        }

        [HttpGet("buscar-por-id")]
        public async Task<IActionResult> BuscarPorId(int idcSite)
        {
            var sites = await _siteRepository.BuscarPorId(idcSite);
            return Ok(sites);
        }

        [HttpPost("cadastrar")]
        public async Task<IActionResult> CadastrarSite([FromForm] SiteRequestDTO site)
        {
            if (site == null)
                return BadRequest("Dados inválidos.");

            try
            {
                await _siteRepository.CadastrarSite(site);
                return Ok(new { message = _localizer["SiteCadastrado"] });
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Erro ao cadastrar site: {ex.Message}");
            }
        }

        [HttpPut("atualizar-site/{id}")]
        public async Task<IActionResult> PutSite(int id, [FromForm] SiteRequestDTO site)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            await _siteRepository.AtualizarSite(id, site);
            return Ok(new { message = _localizer["SiteAtualizado"] });
        }


        [HttpDelete("deletar-site")]
        public async Task<IActionResult> Delete(int id)
        {
            var deletado = await _siteRepository.Delete(id);
            if (!deletado)
                return NotFound();

            return Ok(new { message = _localizer["DeletarSite"] });
        }

        [HttpGet("listar-dados-carga")]
        public async Task<IActionResult> BuscarDadosCargaPorSite(int idcSite)
        {
            var dadosGrafico = await _siteRepository.BuscarDadosCargaPorSite(idcSite);
            return Ok(dadosGrafico);
        }

        [HttpGet("listar-dados-descarga")]
        public async Task<IActionResult> BuscarDadosDescargaPorSite(int idcSite)
        {
            var dadosGrafico = await _siteRepository.BuscarDadosDescargaPorSite(idcSite);
            return Ok(dadosGrafico);
        }
    }
}
