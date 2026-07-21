using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SagaPlanner_API.Application.DTOs.Usuario.Requests;
using SagaPlanner_API.Application.DTOs.Usuario.Responses;
using SagaPlanner_API.Application.Services;
using SagaPlanner_API.Domain.Entities;
using SagaPlanner_API.Infrastructure.Repository;
using System.ComponentModel.DataAnnotations.Schema;
using Twilio.Jwt.AccessToken;

namespace SagaPlanner_API.Presentation.Controllers
{
    [ApiController]
    [Route("api/[controller]")]

    public class UsuarioController : ControllerBase
    {
        private readonly UsuarioRepository _repository;
        private readonly EmpresaRepository _empresaRepository;
        private readonly JsonLocalizationService _localizer;

        public UsuarioController(UsuarioRepository repository, EmpresaRepository empresaRepository, JsonLocalizationService localizer)
        {
            _repository = repository;
            _empresaRepository = empresaRepository;
            _localizer = localizer;
        }

        [HttpGet("listar-usuarios")]
        [Authorize]
        public async Task<IActionResult> GetAll(int idcEmpresa, int pageNumber, int pageSize, string orderBy, bool ascendente)
        {
            var usuarios = await _repository.GetAll(idcEmpresa, pageNumber, pageSize, orderBy, ascendente);
            return Ok(usuarios);
        }

        [HttpGet("listar-usuario/{id}")]
        [Authorize]
        public async Task<IActionResult> GetById(int id)
        {
            var usuario = await _repository.GetById(id);
            if (usuario == null)
                return NotFound();

            return Ok(usuario);
        }

        [HttpGet("listar-usuario")]
        public async Task<IActionResult> GetByCodigoUsuario(string codigoUsuario)
        {
            var usuario = await _repository.GetByCodigo(codigoUsuario);
            if (usuario == null)
                return NotFound();
            var empresa = await _empresaRepository.ObterEmpresaPorId(usuario.IdcEmpresa);

            return Ok(new
            {
                usuario.IdcEmpresa,
                usuario.IdcTipoUsuario,
                usuario.NomeUsuario,
                usuario.IdcTransportadora,
                empresa.NomeEmpresa
            });
        }

        [HttpPost("cadastrar-usuario")]
        //[Authorize]
        public async Task<ActionResult<UsuarioResponseDTO>> Create([FromBody] UsuarioCreateDTO usuarioDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (usuarioDto.IdcTransportadora == 0)
            {
                usuarioDto.IdcTransportadora = null;
            }

            var usuarioExistente = await _repository.GetByCodigo(usuarioDto.CodigoUsuario);

            if (usuarioExistente != null)
            {
                return Conflict(new { Mensagem = _localizer["CodigoUsuarioExistente"] });
            }


            var usuario = new Usuario
            {
                IdcUsuario = usuarioDto.IdcUsuario,
                CodigoUsuario = usuarioDto.CodigoUsuario,
                NomeUsuario = usuarioDto.NomeUsuario,
                Senha = usuarioDto.Senha,
                IdcEmpresa = usuarioDto.IdcEmpresa,
                IdcTipoUsuario = usuarioDto.IdcTipoUsuario,
                IdcSituacaoUsuario = usuarioDto.IdcSituacaoUsuario,
                IdcTransportadora = usuarioDto.IdcTransportadora,
                EmailNotificacao = usuarioDto.EmailNotificacao,
            };

            if (usuario.Senha.Length < 8)
            {
                return Conflict(new { Mensagem = _localizer["TamanhoSenhaUsuario"] });
            }

            var usuarioCriado = await _repository.Create(usuario);

            var response = new UsuarioResponseDTO
            {
                IdcUsuario = usuarioCriado.IdcUsuario,
                CodigoUsuario = usuarioCriado.CodigoUsuario,
                NomeUsuario = usuarioCriado.NomeUsuario,
                DataCriacao = usuarioCriado.DataCriacao,
                NomeTipoUsuario = "Ativo",
                NomeSituacaoUsuario = "Ativo",
                Mensagem = _localizer["UsuarioCadastrado"]
            };

            return CreatedAtAction(nameof(GetById), new { id = usuarioCriado.IdcUsuario }, response);
        }


        [HttpPut("atualizar-usuario/{id}")]
        [Authorize]
        public async Task<IActionResult> PutUsuario(int id, [FromBody] Usuario usuario)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }



            await _repository.AtualizarUsuario(id, usuario);
            return Ok(new { message = _localizer["UsuarioAtualizado"] });
        }

        [HttpDelete("deletar-usuario/{id}")]
        [Authorize]
        public async Task<IActionResult> Delete(int id)
        {
            var deletado = await _repository.Delete(id);
            if (!deletado)
                return NotFound();

            return Ok(new { message = _localizer["DeletarUsuario"] });
        }

        [HttpGet("listar-situacoes")]
        [Authorize]
        public async Task<ActionResult<IEnumerable<Usuario>>> listarSituacoesUsuario()
        {
            try
            {
                var situacoes = await _repository.ObterSituacoesUsuario();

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

        [HttpGet("listar-tipos-usuario")]
        [Authorize]
        public async Task<ActionResult<IEnumerable<TipoUsuario>>> listarTiposUsuario()
        {
            try
            {
                var tipos = await _repository.ObterTiposUsuario();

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

        [HttpPut("{codigoUsuario}/senha")]
        public async Task<IActionResult> AtualizarSenha(string codigoUsuario, UsuarioSenhaUpdateDTO dto)
        {
            try
            {
                await _repository.AtualizarSenhaUsuario(codigoUsuario, dto.CurrentPassword, dto.NewPassword);
                return Ok(new { message = "Senha alterada com sucesso!" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

    }
}
