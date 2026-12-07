using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SagaPlanner_API.Application.DTOs.Wms;
using SagaPlanner_API.Application.Services;
using SagaPlanner_API.Domain.Entities;
using SagaPlanner_API.Infrastructure.Repository;

namespace SagaPlanner_API.Presentation.Controllers
{
    /// <summary>Configuração do WMS de um site. Só para administradores da empresa do site.</summary>
    [Route("api/Site/{idcSite:int}/wms")]
    [ApiController]
    [Authorize]
    public class ConectorWmsController : ControllerBase
    {
        private const int TipoUsuarioAdministrador = 1;

        private readonly WmsService _wmsService;
        private readonly SiteRepository _siteRepository;
        private readonly UsuarioRepository _usuarioRepository;

        public ConectorWmsController(WmsService wmsService, SiteRepository siteRepository, UsuarioRepository usuarioRepository)
        {
            _wmsService = wmsService;
            _siteRepository = siteRepository;
            _usuarioRepository = usuarioRepository;
        }

        [HttpGet]
        public async Task<IActionResult> Obter(int idcSite)
        {
            var (site, recusa) = await ObterSiteAutorizado(idcSite);
            return recusa ?? Ok(WmsService.ObterConector(site!));
        }

        [HttpPut]
        public async Task<IActionResult> Salvar(int idcSite, ConectorWmsRequest dto)
        {
            var (site, recusa) = await ObterSiteAutorizado(idcSite);
            if (recusa != null) return recusa;

            await _wmsService.SalvarConector(site!, dto);
            return NoContent();
        }

        /// <summary>Testa os dados informados, sem gravar.</summary>
        [HttpPost("testar")]
        public async Task<IActionResult> Testar(int idcSite, ConectorWmsRequest dto)
        {
            var (site, recusa) = await ObterSiteAutorizado(idcSite);
            return recusa ?? Ok(await _wmsService.TestarConector(site!, dto));
        }

        private async Task<(Site? Site, IActionResult? Recusa)> ObterSiteAutorizado(int idcSite)
        {
            var usuario = await _usuarioRepository.ObterAtivo(User);
            if (usuario == null) return (null, Unauthorized(new { error = "Usuário não encontrado ou inativo." }));

            if (usuario.IdcTipoUsuario != TipoUsuarioAdministrador)
            {
                return (null, StatusCode(StatusCodes.Status403Forbidden, new { error = "Só administradores podem configurar o WMS." }));
            }

            var site = await _siteRepository.BuscarPorIdInterno(idcSite);
            return site == null || site.IdcEmpresa != usuario.IdcEmpresa
                ? (null, NotFound(new { error = "Site não encontrado." }))
                : (site, null);
        }
    }
}
