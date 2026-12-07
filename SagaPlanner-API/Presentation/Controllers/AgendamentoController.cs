using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SagaPlanner_API.Application.DTOs.Agendamento.Requests;
using SagaPlanner_API.Application.DTOs.Agendamento.Responses;
using SagaPlanner_API.Application.DTOs.Agendamento.Shared;
using SagaPlanner_API.Application.DTOs.Ordem.Responses;
using SagaPlanner_API.Application.DTOs.Wms;
using SagaPlanner_API.Application.Services;
using SagaPlanner_API.Infrastructure.Repository;

namespace SagaPlanner_API.Presentation.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class AgendamentoController : ControllerBase
    {
        private readonly AgendamentoService _agendamentoService;
        private readonly WmsService _wmsService;
        private readonly SiteRepository _siteRepository;
        private readonly UsuarioRepository _usuarioRepository;

        public AgendamentoController(
            AgendamentoService agendamentoService,
            WmsService wmsService,
            SiteRepository siteRepository,
            UsuarioRepository usuarioRepository)
        {
            _agendamentoService = agendamentoService;
            _wmsService = wmsService;
            _siteRepository = siteRepository;
            _usuarioRepository = usuarioRepository;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<AgendamentoResponse>>> GetAgendamentos(
            [FromQuery] long idcSite,
            [FromQuery] FiltroAgendamentoDTO filtro
            //[FromQuery] string? includes
            )
        {
            var agendamentos = await _agendamentoService.ObterAgendamentos(idcSite, filtro);
            return Ok(agendamentos);
        }

        [HttpGet("agendamento-portaria")]
        public async Task<ActionResult<IEnumerable<AgendamentoResponse>>> ObterAgendamentosPortaria(int idcSite)
        {
            var agendamentos = await _agendamentoService.ObterAgendamentosPortaria(idcSite);
            return Ok(agendamentos);
        }


        [HttpGet("{idc}")]
        public async Task<ActionResult<AgendamentoResponse>> GetAgendamento(long idc)
        {
            var agendamento = await _agendamentoService.AgendamentoPorId(idc);
            return Ok(agendamento);
        }

        [HttpGet("porIdentificador")]
        public async Task<ActionResult<AgendamentoResponse>> GetAgendamentoPorIdentificador(
            [FromQuery] string tipo,
            [FromQuery] string identificador,
            [FromQuery] long idcSite,
            [FromQuery] long idcEmpresa,
            [FromQuery] int intervaloHoras = 48,// temporário
            [FromQuery] string includes = ""
        )
        {
            var agendamento = await _agendamentoService.AgendamentoPorIdentificador(tipo, identificador, idcSite, idcEmpresa, intervaloHoras, includes);
            return Ok(agendamento);
        }

        [HttpGet("agendamentosEsperando")]
        public async Task<ActionResult<IEnumerable<AgendamentoResponse>>> GetAgendamentosEmEspera(int idcSite, int idcTipoOperacao, int? idcTipoLocal = 1)
        {
            var agendamentos = await _agendamentoService.AgendamentosEsperandoEmSite(idcSite, idcTipoOperacao, idcTipoLocal);
            return Ok(agendamentos);
        }

        [HttpGet("{idcAgendamento}/Ordens")]
        public async Task<ActionResult<IEnumerable<OrdemResponseDTO>>> GetOrdensDoAgendamento(long idcAgendamento)
        {
            var ordens = await _agendamentoService.OrdensDoAgendamento(idcAgendamento);
            return Ok(ordens);
        }

        [HttpPost]
        public async Task<ActionResult> PostAgendamento(AgendamentoCreateDTO agendamentoDto)
        {
            var (agendamentoIdc, wms) = await _agendamentoService.CriarAgendamento(agendamentoDto);
            var agendamentoCriado = await _agendamentoService.AgendamentoPorId(agendamentoIdc);
            agendamentoCriado.Wms = wms;
            return CreatedAtAction(nameof(GetAgendamento), new { idc = agendamentoIdc }, agendamentoCriado);
        }

        /// <summary>Reenvia ao WMS o aviso de um agendamento já salvo.</summary>
        [HttpPost("{idcAgendamento}/wms")]
        public async Task<ActionResult<ResultadoWms>> PostAvisarWms(long idcAgendamento)
        {
            var usuario = await _usuarioRepository.ObterAtivo(User);
            if (usuario == null) return Unauthorized(new { error = "Usuário não encontrado ou inativo." });

            var site = await _siteRepository.ObterPorAgendamento(idcAgendamento);
            if (site == null || site.IdcEmpresa != usuario.IdcEmpresa) return NotFound(new { error = "Agendamento não encontrado." });

            return Ok(await _wmsService.AvisarAgendamento(idcAgendamento));
        }

        /// <summary>Situação no WMS dos veículos em atendimento nas docas do site. Para a tela de pátio, que consulta em intervalos.</summary>
        [HttpGet("situacao-wms")]
        public async Task<ActionResult<SituacaoDocasWms>> GetSituacaoWms(int idcSite)
        {
            var usuario = await _usuarioRepository.ObterAtivo(User);
            if (usuario == null) return Unauthorized(new { error = "Usuário não encontrado ou inativo." });

            var site = await _siteRepository.BuscarPorIdInterno(idcSite);
            if (site == null || site.IdcEmpresa != usuario.IdcEmpresa) return NotFound(new { error = "Site não encontrado." });

            return Ok(await _wmsService.ConsultarSituacaoDocas(site));
        }

        [HttpPost("{idcAgendamento}/Chegada")]
        public async Task<ActionResult> PostChegada(long idcAgendamento)
        {
            var local = await _agendamentoService.RegistrarChegada(idcAgendamento);
            return Ok(new { message = "Chegada registrada com sucesso!", localEscolhido = local });
        }

        [HttpPost("/Chegada/Código/{CódigoAgendamento}")]
        public async Task<ActionResult> PostChegadaPorCodigo(string CódigoAgendamento)
        {
            return Ok();
        }

        [HttpPost("{idcAgendamento}/Saida")]
        public async Task<ActionResult> PostSaida(long idcAgendamento)
        {
            await _agendamentoService.RegistrarSaida(idcAgendamento);
            return Ok(new { message = "Saída registrada com sucesso!" });
        }

        public record AssociarOrdemRequest(long IdcOrdem, long IdcAgendamento, DateTime? DataAgendamento);
        [HttpPost("AssociarOrdem")]
        public async Task<ActionResult> PostAssociarOrdem([FromBody] AssociarOrdemRequest request)
        {
            await _agendamentoService.AssociarOrdemAgendamento(request.IdcOrdem, request.IdcAgendamento, request.DataAgendamento);
            return Ok(new { message = "Ordem associada ao agendamento com sucesso" });
        }

        public record AssociarLocalRequest(long IdcLocal, long IdcAgendamento);
        [HttpPost("AssociarLocal")]
        public async Task<ActionResult> PostAssociarLocal([FromBody] AssociarLocalRequest request)
        {
            await _agendamentoService.AssociarLocalAgendamento(request.IdcLocal, request.IdcAgendamento);
            return Ok(new { message = "Local associado ao agendamento com sucesso" });
        }

        [HttpPut("{idcAgendamento}")]
        public async Task<IActionResult> PutAgendamento(long idcAgendamento, AgendamentoUpdateDTO agendamentoDto)
        {
            if (idcAgendamento != agendamentoDto.IdcAgendamento)
            {
                return BadRequest("O ID na rota não corresponde ao ID no corpo da requisição.");
            }
            await _agendamentoService.AtualizarAgendamento(idcAgendamento, agendamentoDto);
            return Ok();
        }

        [HttpDelete("{idc}")]
        public async Task<ActionResult> DeleteAgendamento(long idc)
        {
            await _agendamentoService.DeletarAgendamento(idc);
            return Ok();
        }

        [HttpDelete("Cancelar/{idc}")]
        public async Task<ActionResult> PostCancelarAgendamento(long idc)
        {
            //Console.WriteLine("Cancelando agendamento...");
            await _agendamentoService.CancelarAgendamento(idc);
            return Ok(new { message = "Agendamento cancelado com sucesso!" });
        }

        [HttpGet("historico")]
        public async Task<IActionResult> GetHistorico(
            [FromQuery] DateTime? periodoInicio,
            [FromQuery] DateTime? periodoFim,
            [FromQuery(Name = "idsite")] long idSite,
            [FromQuery] string tipo = "")
        {
            var result = await _agendamentoService.ObterHistoricoAsync(periodoInicio, periodoFim, tipo, idSite);
            return Ok(result);
        }

        [HttpGet("relatorio/abertos")]
        public async Task<IActionResult> GetRelatorioAbertos(
            [FromQuery] long idcSite,
            [FromQuery] DateTime? data,
            [FromQuery] int? idTransportadora,
            [FromQuery] int? idMotorista,
            [FromQuery] long? idVeiculo)
        {
            var result = await _agendamentoService.ObterRelatorioAbertosAsync(
                idcSite, data, idTransportadora, idMotorista, idVeiculo);
            return Ok(result);
        }

        [HttpGet("relatorio/indicadores-diarios")]
        public async Task<IActionResult> GetIndicadoresDiarios(
            [FromQuery] long idcSite,
            [FromQuery] DateTime dataIni,
            [FromQuery] DateTime dataFim,
            [FromQuery] int? idTipoOperacao)
        {
            var result = await _agendamentoService.ObterIndicadoresDiariosAsync(
                idcSite, dataIni, dataFim, idTipoOperacao);

            return Ok(result);
        }
        [HttpGet("relatorio/ordens-pendentes")]

        public async Task<IActionResult> GetRelatorioOrdensPendentes(
            [FromQuery] long idcSite,
            [FromQuery] int? idTipoOperacao,
            [FromQuery] int statusPendente = 1

        )
        {
            if (idcSite <= 0) return BadRequest("idcSite é obrigatório.");

            var result = await _agendamentoService.ObterOrdensPendentesAsync(
                idcSite, statusPendente, idTipoOperacao
            );

            return Ok(result);
        }

        [HttpGet("aguardando-servico/{idcSite}/{idcTipoLocal}")]
        public async Task<ActionResult<IEnumerable<PackageGatewayService.AgendamentoEmEsperaDTO>>> GetAgendamentosAguardandoServico(int idcSite, int idcTipoLocal)
        {
            var agendamentos = await _agendamentoService.ObterAgendamentosAguardandoServico(idcSite, idcTipoLocal);
            return Ok(agendamentos);
        }

        [HttpPost("{idcAgendamento}/iniciar-atendimento")]
        public async Task<ActionResult> PostIniciarAtendimento(long idcAgendamento)
        {
            await _agendamentoService.IniciarAtendimento(idcAgendamento);
            return Ok(new { message = "Atendimento iniciado com sucesso!" });
        }

        public record FinalizarAtendimentoDTO(string Observacao, int Valor);
        [HttpPost("{idcAgendamento}/finalizar-atendimento")]
        public async Task<ActionResult> PostFinalizarAtendimento(long idcAgendamento, [FromBody] FinalizarAtendimentoDTO finalizarAtendimentoDTO)
        {
            await _agendamentoService.FinalizarAtendimento(idcAgendamento, finalizarAtendimentoDTO.Valor, finalizarAtendimentoDTO.Observacao);
            return Ok(new { message = "Atendimento finalizado com sucesso!" });
        }

        [HttpGet("teste")]
        public async Task<ActionResult> GetTeste()
        {
            return Ok(await _agendamentoService.Teste());
        }
    }
}
