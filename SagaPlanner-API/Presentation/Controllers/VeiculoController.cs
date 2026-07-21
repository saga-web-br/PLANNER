using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SagaPlanner_API.Application.DTOs.Veiculo;
using SagaPlanner_API.Application.Services;
using SagaPlanner_API.Domain.Entities;
using SagaPlanner_API.Infrastructure.Repository;

namespace SagaPlanner_API.Presentation.Controllers
{

    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class VeiculoController : ControllerBase
    {
        private readonly VeiculoRepository _repository;
        private readonly JsonLocalizationService _localizer;
        public VeiculoController(VeiculoRepository repository, JsonLocalizationService localizer)
        {
            _repository = repository;
            _localizer = localizer;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Veiculo>>> ListarVeiculos(int idcTransportadora, int idcEmpresa)
        {
            try
            {
                var veiculos = await _repository.ObterTodosVeiculos(idcTransportadora, idcEmpresa);
                return Ok(veiculos);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Erro ao listar veículos: {ex.Message}");
            }
        }

        [HttpGet("porIdc")]
        public async Task<ActionResult<Veiculo>> getVeiculo(long idc)
        {
            try
            {
                var veiculo = await _repository.ObterVeiculo(idc);
                if (veiculo == null)
                {
                    return NotFound($"Veículo {idc} não encontrado.");
                }

                return Ok(veiculo);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Erro ao listar veículo: {ex.Message}");
            }
        }

        [HttpGet("porTipo")]
        public async Task<ActionResult<IEnumerable<Veiculo>>> getVeiculoTipo(long idcTransportadora, long idcTipo)
        {
            try
            {
                var veiculo = await _repository.ObterVeiculosPorTipo(idcTransportadora, idcTipo);
                if (veiculo == null)
                {
                    return NotFound($"Não foi encontrado nenhum veículo deste tipo.");
                }

                return Ok(veiculo);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Erro ao listar veículos: {ex.Message}");
            }
        }

        [HttpGet("listar-situacoes")]
        public async Task<ActionResult<IEnumerable<Veiculo>>> listarSituacoesVeiculo()
        {
            try
            {
                var situacoes = await _repository.ObterSituacoesVeiculo();

                if (!situacoes.Any())
                {
                    return NotFound("Nenhuma situação encontrada.");
                }
                return Ok(situacoes);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Erro ao listar situações: {ex.Message}");
            }
        }

        [HttpGet("listar-modelos")]
        public async Task<ActionResult<IEnumerable<ModeloVeiculo>>> listarModelosVeiculo(long idcTipoVeiculo)
        {
            try
            {
                var modelos = await _repository.ObterModelosVeiculo(idcTipoVeiculo);

                if (!modelos.Any())
                {
                    return NotFound("Nenhuma situação encontrada.");
                }
                return Ok(modelos);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Erro ao listar situações: {ex.Message}");
            }
        }

        [HttpGet("listar-tipos")]
        public async Task<ActionResult<IEnumerable<TipoVeiculo>>> listarTiposVeiculo()
        {
            try
            {
                var tipos = await _repository.ObterTiposVeiculo();

                if (!tipos.Any())
                {
                    return NotFound("Nenhuma situação encontrada.");
                }
                return Ok(tipos);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Erro ao listar situações: {ex.Message}");
            }
        }

        [HttpGet("listar-tipo-por-id")]
        public async Task<ActionResult<IEnumerable<TipoVeiculo>>> listarTiposVeiculoPorId(int idcTipoVeiculo)
        {
            try
            {
                var tipos = await _repository.ObterListaTipoVeiculoPorId(idcTipoVeiculo);

                if (!tipos.Any())
                {
                    return NotFound("Nenhuma situação encontrada.");
                }
                return Ok(tipos);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Erro ao listar situações: {ex.Message}");
            }
        }

        [HttpGet("listar-transportadoras")]
        public async Task<ActionResult<IEnumerable<Transportadora>>> listarTransportadoras(int idcEmpresa)
        {
            try
            {
                var transportadoras = await _repository.ObterTransportadoras(idcEmpresa);

                if (!transportadoras.Any())
                {
                    return NotFound("Nenhuma transportadora encontrada.");
                }
                return Ok(transportadoras);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Erro ao listar transportadoras: {ex.Message}");
            }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> PutVeiculo(long id, Veiculo veiculo)
        {
            await _repository.AtualizarVeiculo(id, veiculo);
            return Ok(new { message = _localizer["Veiculo:MensagemAtualizar"], veiculo });
        }

        [HttpPost("cadastrarTipoVeiculo")]
        public async Task<IActionResult> CadastrarTipoVeiculo([FromBody] TipoVeiculoRequest tipoVeiculo)
        {
            if (tipoVeiculo == null)
                return BadRequest("Dados inválidos.");

            try
            {
                await _repository.CadastrarTipoVeiculo(tipoVeiculo);
                return Ok(new { mensagem = "Tipo cadastrado com sucesso!" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Erro ao cadastrar Tipo: {ex.Message}");
            }
        }

        [HttpPost("cadastrarVeiculo")]
        public async Task<IActionResult> CadastrarVeiculo(int idEmpresa, [FromBody] VeiculoRequest veiculo)
        {
            if (veiculo == null)
                return BadRequest("Dados inválidos.");

            try
            {
                var placaExistente = await _repository.VerificarPlacaExistente(veiculo.PlacaVeiculo);
                if (placaExistente)
                {
                    return BadRequest("Placa já existente!");
                }
                await _repository.CadastrarNovoVeiculo(veiculo);
                return Ok(new { message = _localizer["Veiculo:VeiculoCadastrado"], veiculo });
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Erro ao cadastrar Veiculo: {ex.Message}");
            }
        }

        [HttpPost("cadastrarModeloVeiculo")]
        public async Task<IActionResult> CadastrarModeloVeiculo([FromBody] ModeloVeiculoRequest modeloVeiculo)
        {
            if (modeloVeiculo == null)
                return BadRequest("Dados inválidos.");

            try
            {
                await _repository.CadastrarModeloVeiculo(modeloVeiculo);
                return Ok(new { message = _localizer["ModeloVeiculo:ModeloCadastrado"] });
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Erro ao cadastrar Modelo: {ex.Message}");
            }
        }


        [HttpPut("atualizarModeloVeiculo/{id}")]
        public async Task<IActionResult> atualizarModeloVeiculo(long id, ModeloVeiculoRequest modeloVeiculo)
        {
            await _repository.AtualizarModeloVeiculo(id, modeloVeiculo);
            return Ok(new { message = _localizer["ModeloVeiculo:MensagemAtualizar"], modeloVeiculo });
        }

        [HttpDelete("excluirModeloVeiculo/{id}")]
        [Authorize]
        public async Task<IActionResult> Delete(int id)
        {
            await _repository.DeletarModelo(id);
            return Ok(new { message = _localizer["ModeloVeiculo:MensagemDeletar"] });
        }

        [HttpPut("atualizarTipoVeiculo/{id}")]
        public async Task<IActionResult> atualizarTipoVeiculo(int id, TipoVeiculoRequest tipoVeiculo)
        {
            await _repository.AtualizarTipoVeiculo(id, tipoVeiculo);
            return Ok(new { message = _localizer["ModeloVeiculo:MensagemAtualizar"], tipoVeiculo });
        }

        [HttpDelete("excluirTipoVeiculo/{id}")]
        [Authorize]
        public async Task<IActionResult> DeletarTipo(int id)
        {
            await _repository.DeletarTipo(id);
            return Ok(new { message = _localizer["TipoVeiculo:MensagemDeletar"] });
        }


        [HttpDelete("deletar-veiculo")]
        [Authorize]
        public async Task<IActionResult> DeletarVeiculo(int id)
        {
            var deletado = await _repository.DeletarVeiculo(id);
            if (!deletado)
                return NotFound();

            return Ok(new { message = _localizer["Veiculo:MensagemDeletar"] });
        }

    }
}
