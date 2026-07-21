using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SagaPlanner_API.Application.DTOs.Motorista;
using SagaPlanner_API.Application.Services;
using SagaPlanner_API.Domain.Entities;

namespace SagaPlanner_API.Presentation.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class MotoristaController : ControllerBase
    {
        private readonly MotoristaService _motoristaService;
        private readonly JsonLocalizationService _localizer;
        public MotoristaController(MotoristaService motoristaService, JsonLocalizationService localizer)
        {
            _motoristaService = motoristaService;
            _localizer = localizer;
        }

        // GET
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Motorista>>> GetMotoristas(long? idcTransportadora, long idcEmpresa)
        {
            if (idcTransportadora <= 0)
            {
                return BadRequest("O ID da transportadora é inválido.");
            }

            var motoristas = await _motoristaService.ObterMotoristas(idcTransportadora, idcEmpresa);
            return Ok(motoristas);
        }

        [HttpGet("ativos")]
        public async Task<ActionResult<IEnumerable<Motorista>>> GetMotoristasAtivos(long idcTransportadora)
        {
            if (idcTransportadora <= 0)
            {
                return BadRequest("O ID da transportadora é inválido.");
            }

            var motoristas = await _motoristaService.ObterMotoristasPorTransportadoraAtivos(idcTransportadora);
            return Ok(motoristas);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Motorista>> GetMotorista(int id)
        {
            var motorista = await _motoristaService.ObterMotoristaPorId(id);
            return Ok(motorista);
        }

        // POST
        [HttpPost]
        public async Task<ActionResult<Motorista>> PostMotorista(Motorista motorista)
        {
            var motoristaCriado = await _motoristaService.CriarMotorista(motorista);
            return Ok(new { message = _localizer["Motorista:MotoristaCadastrado"], motorista });
        }

        [HttpPost("porCodigo")]
        public async Task<ActionResult<List<Motorista>>> PostMotoristaImportacao(List<MotoristaRequest> motoristas)
        {
            var motoristasCriados = await _motoristaService.CriarMotoristaImportacao(motoristas);

            return Ok(new
            {
                message = _localizer["Motorista:MotoristasCadastrados"],
                motoristas = motoristasCriados
            });
        }



        // PUT
        [HttpPut("{id}")]
        public async Task<IActionResult> PutMotorista(long id, Motorista motorista)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            await _motoristaService.AtualizarMotorista(id, motorista);
            return Ok(new { message = _localizer["Motorista:MensagemAtualizar"] });
        }

        // DELETE
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteMotorista(long id)
        {
            await _motoristaService.DesativarMotorista(id);
            return Ok(new { message = _localizer["Motorista:MensagemDeletar"] });
        }
    }
}
