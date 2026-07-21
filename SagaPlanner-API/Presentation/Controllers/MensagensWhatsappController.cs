using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SagaPlanner_API.Services;

namespace SagaPlanner_API.Controllers
{
    [Route("api/mensagens")]
    [ApiController]
    [Authorize]
    public class MensagensWhatsappController : ControllerBase
    {
        private readonly MensagensWhatsappService _mensagensWhatsappService;

        public MensagensWhatsappController(MensagensWhatsappService mensagensWhatsappService)
        {
            _mensagensWhatsappService = mensagensWhatsappService;
        }

        [HttpGet("{idcEmpresa}")]
        public async Task<IActionResult> GetMensagens(int idcEmpresa)
        {
            var mensagens = await _mensagensWhatsappService.ObterMensagens(idcEmpresa);
            return Ok(mensagens);
        }

        [HttpPut("{idcEmpresa}/{key}")]
        public async Task<IActionResult> UpdateMensagem(int idcEmpresa, string key, [FromBody] string conteudo)
        {
            await _mensagensWhatsappService.AtualizarMensagem(idcEmpresa, key, conteudo);
            return Ok(new { message = $"Mensagem com chave {key} atualizada com sucesso!" });
        }
    }
}
