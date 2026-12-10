using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SagaPlanner_API.Application.DTOs.Carga;
using SagaPlanner_API.Application.Services;

namespace SagaPlanner_API.Presentation.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class CargaController : ControllerBase
    {
        private readonly CargaService _cargaService;

        public CargaController(CargaService cargaService)
        {
            _cargaService = cargaService;
        }

        // POST api/carga/calcular
        [HttpPost("calcular")]
        public ActionResult<CargaResponse> Calcular([FromBody] CargaRequest request, CancellationToken cancellationToken)
        {
            return Ok(_cargaService.Calcular(request, cancellationToken));
        }
    }
}
