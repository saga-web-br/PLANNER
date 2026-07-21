using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SagaPlanner_API.Application.DTOs.Rota;
using SagaPlanner_API.Application.Services;
using SagaPlanner_API.Domain.Entities;

namespace SagaPlanner_API.Presentation.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    //[Authorize]
    public class RotaController : ControllerBase
    {
        private readonly RotaService _rotaService;

        public RotaController(RotaService rotaService)
        {
            _rotaService = rotaService;
        }

        // GET
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Rota>>> GetRotas()
        {
            var rotas = await _rotaService.ObterRotas();
            return Ok(rotas);
        }

        [HttpGet("porTransportadora")]
        public async Task<ActionResult<IEnumerable<Rota>>> GetRotasPorTransportadora(long idcTransportadora)
        {
            var rotas = await _rotaService.ObterRotasPorTransportadora(idcTransportadora);
            return Ok(rotas);
        }

        [HttpPost]
        public async Task CadastrarRota([FromBody] RotaRequest rota) => await _rotaService.CadastrarRotaAsync(rota);

        [HttpPut("{id}")]
        public async Task<IActionResult> PutRota(int id, RotaRequest rota)
        {
            await _rotaService.AtualizarRotaAsync(id, rota);
            return Ok(new { message = "Rota atualizado com sucesso!" });
        }

        [HttpDelete("{id}")]
        public async Task DeletarRota(int rota) => await _rotaService.DeletarRotaAsync(rota);

    }
}
