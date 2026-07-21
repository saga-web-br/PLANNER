using Microsoft.AspNetCore.Mvc;
using SagaPlanner_API.Application.DTOs.Fluxo_Operacao;
using SagaPlanner_API.Application.Services;
using SagaPlanner_API.Domain.Entities;

namespace SagaPlanner_API.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class FluxoOperacaoController : ControllerBase
    {
        private readonly FluxoOperacaoService _fluxoOperacaoService;
        private readonly JsonLocalizationService _localizer;

        public FluxoOperacaoController(FluxoOperacaoService fluxoOperacaoService, JsonLocalizationService localizer)
        {
            _fluxoOperacaoService = fluxoOperacaoService;
            _localizer = localizer;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<FluxoOperacao>>> GetTodosFluxos(int idEmpresa)
        {
            var fluxos = await _fluxoOperacaoService.ObterTodos(idEmpresa);
            return Ok(fluxos);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<FluxoOperacao>> GetFluxoPorId(int id)
        {
            var fluxo = await _fluxoOperacaoService.ObterPorIdComServico(id);

            if (fluxo == null)
            {
                return NotFound();
            }

            return Ok(fluxo);
        }

        [HttpPost]
        public async Task<ActionResult<FluxoOperacao>> Post([FromBody] FluxoOperacaoCreateDto dto)
        {
            try
            {
                var duplicados = dto.Servicos
                    .GroupBy(s => s.NumeroSequenciaOperacao)
                    .Where(g => g.Count() > 1)
                    .Select(g => g.Key)
                    .ToList();

                if (duplicados.Any())
                {
                    return BadRequest(new { error = $"Número de sequência duplicado(s): {string.Join(", ", duplicados)}" });
                }

                var fluxo = await _fluxoOperacaoService.CriarFluxoOperacaoAsync(dto);
                return Ok(new { message = _localizer["Fluxo:FluxoCadastrado"], fluxo });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteFluxoOperacao(int id)
        {
            var removido = await _fluxoOperacaoService.RemoverFluxoOperacao(id);

            if (!removido)
                return NotFound();

            return Ok(new { message = _localizer["Fluxo:MensagemDeletar"] });
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] FluxoOperacaoDto dto)
        {
            try
            {
                var fluxoExistente = await _fluxoOperacaoService.ObterPorIdComServico(id);
                if (fluxoExistente == null)
                    return NotFound(new { message = "Fluxo não encontrado" });

                await _fluxoOperacaoService.AtualizarFluxo(id, dto);
                return Ok(new { message = "Fluxo atualizado com sucesso" });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

    }
}
