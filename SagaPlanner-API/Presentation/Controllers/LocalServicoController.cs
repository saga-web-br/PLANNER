using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SagaPlanner_API.Application.DTOs.LocalServico;
using SagaPlanner_API.Application.Services.LocalServico;
using SagaPlanner_API.Application.Services;

namespace SagaPlanner_API.Presentation.Controllers
{
    [Route("api/local-servico")]
    [ApiController]
    [Authorize]
    public class LocalServicoController : ControllerBase
    {
        private readonly LocalServicoService _localServicoService;
        private readonly PackageGatewayService _gatewayService;

        public LocalServicoController(LocalServicoService localServicoService, PackageGatewayService gatewayService)
        {
            _localServicoService = localServicoService;
            _gatewayService = gatewayService;
        }

        public class LocalServicoAssociarRequest
        {
            public long IdcLocal { get; set; }
        }

        [HttpPost("{idcAgendamento}/associar-local")]
        public async Task<IActionResult> AssociarVeiculoAoLocal(long idcAgendamento, [FromBody] LocalServicoAssociarRequest request)
        {
            try
            {
                if (request.IdcLocal <= 0)
                {
                    return BadRequest(new { error = "O IdcLocal é obrigatório para associar o veículo ao local." });
                }

                await _localServicoService.AssociarVeiculoAoLocal(idcAgendamento, request.IdcLocal);
                return Ok(new { message = "Veículo associado ao local com sucesso" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpPost("{idcAgendamento}/iniciar-atendimento")]
        public async Task<IActionResult> IniciarAtendimento(long idcAgendamento)
        {
            try
            {
                await _localServicoService.IniciarAtendimento(idcAgendamento);
                return Ok(new { message = "Atendimento iniciado com sucesso" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpPost("{idcAgendamento}/executar-pesagem")]
        public async Task<ActionResult> ExecutarAtendimentoPesagem(long idcAgendamento, [FromBody] PesagemDTO dados)
        {
            try
            {
                var resultado = await _localServicoService.ExecutarAtendimento(idcAgendamento, dados);
                return Ok(resultado);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpPost("{idcAgendamento}/executar-checklist")]
        public async Task<ActionResult> ExecutarAtendimentoChecklist(long idcAgendamento, [FromBody] ChecklistDetalhadoDTO dados)
        {
            try
            {
                var resultado = await _localServicoService.ExecutarAtendimento(idcAgendamento, dados);
                return Ok(resultado);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpPost("{idcAgendamento}/executar-box")]

        public async Task<ActionResult> ExecutarAtendimentoBox(long idcAgendamento, [FromBody] FinalizarBoxDTO dados)
        {
            try
            {
                var resultado = await _localServicoService.ExecutarAtendimento(idcAgendamento, dados);
                return Ok(resultado);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpGet("{idcAgendamento}/tipo-atendimento")]
        public async Task<ActionResult> GetTipoAtendimento(long idcAgendamento)
        {
            try
            {
                var resultado = await _localServicoService.GetTipoAtendimento(idcAgendamento);
                return Ok(resultado);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpGet("{idcAgendamento}/descobrir-checklist")]
        public async Task<ActionResult> DescobrirChecklist(long idcAgendamento)
        {
            try
            {
                var resultado = await _localServicoService.GetIdcChecklist(idcAgendamento);
                return Ok(new { idcChecklist = resultado });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpGet("aguardando-servico")]
        public async Task<ActionResult> GetVeiculosAguardandoServico([FromQuery] int idcSite, [FromQuery] int idcTipoLocal)
        {
            try
            {
                if (idcSite <= 0 || idcTipoLocal <= 0)
                {
                    return BadRequest("IdcSite e IdcTipoLocal são obrigatórios");
                }

                var resultado = await _gatewayService.GetVeiculosAguardandoServicoDetalhadoAsync(idcSite, idcTipoLocal);
                return Ok(resultado);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        // retorna dados menos detalhados que a aguardando-servico
        [HttpGet("em-espera")]
        public async Task<ActionResult> GetAgendamentosEmEspera([FromQuery] int idcSite, [FromQuery] int idcTipoLocal)
        {
            try
            {
                if (idcSite <= 0 || idcTipoLocal <= 0)
                {
                    return BadRequest("IdcSite e IdcTipoLocal são obrigatórios");
                }

                var resultado = await _gatewayService.GetAgendamentosAguardandoServicoAsync(idcSite, idcTipoLocal);
                return Ok(resultado);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }
    }
}
