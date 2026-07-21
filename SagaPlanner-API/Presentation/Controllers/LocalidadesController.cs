using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SagaPlanner_API.Application.Services;

namespace SagaPlanner_API.Presentation.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class LocalidadesController : ControllerBase
    {
        private readonly IbgeService _ibgeService;

        public LocalidadesController(IbgeService ibgeService)
        {
            _ibgeService = ibgeService;
        }

        [HttpGet("estados")]
        public async Task<IActionResult> GetEstados()
        {
            var estados = await _ibgeService.GetEstadosAsync();
            return Ok(estados);
        }
    }
}
