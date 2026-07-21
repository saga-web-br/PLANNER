using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SagaPlanner_API.Application.DTOs.Transportadora.Requests;
using SagaPlanner_API.Application.Services;
using SagaPlanner_API.Domain.Entities;
using Twilio.TwiML.Messaging;

namespace SagaPlanner_API.Presentation.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class TransportadoraController : ControllerBase
    {
        private readonly TransportadoraService _transportadoraService;
        private readonly JsonLocalizationService _localizer;
        public TransportadoraController(TransportadoraService transportadoraService, JsonLocalizationService localizer)
        {
            _transportadoraService = transportadoraService;
            _localizer = localizer;
        }

        // GET
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Transportadora>>> GetTransportadoras(long idcEmpresa)
        {
            if (idcEmpresa <= 0)
            {
                return BadRequest("O ID da empresa é inválido.");
            }

            var transportadoras = await _transportadoraService.ObterTransportadorasPorEmpresa(idcEmpresa);
            return Ok(transportadoras);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Transportadora>> GetTransportadora(long id)
        {
            var transportadoras = await _transportadoraService.ObterTransportadoraPorId(id);
            return Ok(transportadoras);
        }

        // POST
        [HttpPost]
        public async Task<ActionResult<Transportadora>> PostTransportadora([FromBody] Transportadora transportadora)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var transportadoraCriada = await _transportadoraService.CriarTransportadora(transportadora);
            return Ok(new { message = _localizer["Transportadora:TransportadoraCadastrada"], transportadora });
        }

        // PUT
        [HttpPut("{id}")]
        public async Task<IActionResult> PutTransportadora(long id, [FromBody] TransportadoraRequestDTO transportadora)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            await _transportadoraService.AtualizarTransportadora(id, transportadora);
            return Ok(new { message = _localizer["Transportadora:MensagemAtualizar"] });
        }

        // DELETE
        [HttpDelete]
        public async Task<IActionResult> DeletarTransportadora(int id)
        {
            try
            {
                await _transportadoraService.DeletarTransportadora(id);
                return NoContent();
            }
            catch (Exception ex)
            {
                return BadRequest(new { mensagem = ex.Message });
            }
        }
    }
}
