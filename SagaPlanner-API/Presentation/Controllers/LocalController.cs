using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SagaPlanner_API.Application.DTOs.Local;
using SagaPlanner_API.Application.Services;
using SagaPlanner_API.Domain.Entities;

namespace SagaPlanner_API.Presentation.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class LocaisController : ControllerBase
    {
        private readonly LocalService _localService;
        private readonly JsonLocalizationService _localizer;

        public LocaisController(LocalService localService, JsonLocalizationService localizer)
        {
            _localService = localService;
            _localizer = localizer;
        }

        // GETs Local
        [HttpGet("listar-locais")]
        public async Task<IActionResult> GetAll(long idcSite)
        {
            var locais = await _localService.ObterTodosLocais(idcSite);
            return Ok(locais);
        }

        
        [HttpGet("listar-locais-por-tipo-operacao")]
        public async Task<IActionResult> GetAllLocaisPorTipoOperacao(long idcSite, string idcsTipoOperacao)
        {
            // recebe uma string de tipos de operação (ex.: "1,2", "1", "2,4", etc.)
            var locais = await _localService.ObterTodosLocaisPorTipoOperacao(idcSite, idcsTipoOperacao);
            return Ok(locais);
        }

        [HttpGet("{idc}")]
        public async Task<ActionResult<LocalResponseDTO>> GetById(long idc)
        {
            var local = await _localService.ObterLocalPorId(idc);
            return Ok(local);
        }

        [HttpGet("listar-tipos")]
        public async Task<ActionResult<IEnumerable<TipoLocal>>> GetTiposLocais()
        {
            var tipos = await _localService.ObterTodosTiposLocais();
            return Ok(tipos);
        }

        // POST Local
        [HttpPost("cadastrar-local")]
        public async Task<ActionResult> PostLocal(LocalRequestDTO localRequest)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var localCadastrado = await _localService.CadastrarLocal(localRequest);
            var local = new LocalResponseDTO
            {
                CodigoLocal = localCadastrado.CodigoLocal!,
                IdcSite = localCadastrado.IdcSite,
                IdcTipoLocal = localCadastrado.IdcTipoLocal,
                NomeLocal = localCadastrado.NomeLocal!,
                Latitude = localCadastrado.Latitude!,
                Longitude = localCadastrado.Longitude!,
                QuantidadeMaxVeiculo = localCadastrado.QuantidadeMaxVeiculo,
                NroSequenciaEntrada = localCadastrado.NroSequenciaEntrada,
            };
            return Ok(new { message = _localizer["Local:LocalCadastrado"], localCadastrado });
        }

        // POST Local

        [HttpPut("atualizar-local/{idc}")]
        public async Task<IActionResult> PutLocal([FromRoute] int idc, [FromBody] LocalRequestDTO localUpdate)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var localExistente = await _localService.AtualizarLocal(idc, localUpdate);
            return Ok(new { message = _localizer["Local:MensagemAtualizar"], localExistente });
        }

        // DELETE Local
        [HttpDelete("deletar-local/{id}")]
        public async Task<IActionResult> DeleteLocal(int id)
        {
            await _localService.DeletarLocal(id);
            return Ok(new { message = _localizer["Local:MensagemDeletar"] });
        }

        [HttpGet("locais-disponiveis")]
        public async Task<IActionResult> GetLocais(int idcSite)
        {
            var locais = await _localService.ObterLocaisComAgendamento(idcSite);
            return Ok(locais);
        }

        [HttpGet("locais-por-id-tipo")]
        public async Task<IActionResult> GetLocaisPorIdTipo(int idcTipoLocal, int idcSite)
        {
            var locais = await _localService.ObterTodosLocaisPorIdTipo(idcTipoLocal, idcSite);
            return Ok(locais);
        }

        [HttpGet("tipo-locais")]
        public async Task<IActionResult> GetTipoLocais(int idcEmpresa)
        {
            var tipoLocais = await _localService.ObterTodosTiposLocais(idcEmpresa);
            return Ok(tipoLocais);
        }
    }
}
