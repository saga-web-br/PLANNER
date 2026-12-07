using SagaPlanner_API.Application.DTOs.Wms;
using SagaPlanner_API.Domain.Entities;
using SagaPlanner_API.Domain.Exceptions;
using SagaPlanner_API.Infrastructure.Repository;
using System.Net;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace SagaPlanner_API.Application.Services
{
    /// <summary>Conector com o SAGA WMS de cada site: configuração, aviso de agendamento confirmado e situação das docas.</summary>
    public class WmsService
    {
        private const string RotaConfirmacao = "api/integracao/ConfirmaAgendamentoYms";
        private const string RotaSituacao = "api/integracao/ConsultaSituacaoPedidoYms";
        private const string RotaTeste = "api/integracao/TestaConexaoYms";
        private const string SenhaIlegivel = "A senha gravada do WMS não pode mais ser lida. Informe-a novamente.";
        private static readonly TimeSpan TempoLimite = TimeSpan.FromSeconds(30);

        /// <summary>O WMS responde com os nomes em PascalCase.</summary>
        private static readonly JsonSerializerOptions JsonWms = new(JsonSerializerDefaults.Web);

        /// <summary>Curto, para um servidor fora do ar não segurar a tela pelo tempo limite inteiro.</summary>
        public static readonly TimeSpan TempoConexao = TimeSpan.FromSeconds(5);

        private readonly SiteRepository _siteRepository;
        private readonly OrdemRepository _ordemRepository;
        private readonly AgendamentoRepository _agendamentoRepository;
        private readonly CifraCredencial _cifra;
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly ILogger<WmsService> _logger;

        public WmsService(
            SiteRepository siteRepository,
            OrdemRepository ordemRepository,
            AgendamentoRepository agendamentoRepository,
            CifraCredencial cifra,
            IHttpClientFactory httpClientFactory,
            ILogger<WmsService> logger)
        {
            _siteRepository = siteRepository;
            _ordemRepository = ordemRepository;
            _agendamentoRepository = agendamentoRepository;
            _cifra = cifra;
            _httpClientFactory = httpClientFactory;
            _logger = logger;
        }

        private record Acesso(string Url, string? Usuario, string? Senha);

        public static ConectorWmsResponse ObterConector(Site site) => new(site.UrlWms, site.UsuarioWms, site.SenhaWms != null);

        public async Task SalvarConector(Site site, ConectorWmsRequest dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Url))
            {
                await _siteRepository.SalvarConectorWms(site.IdcSite, null, null, null);
                return;
            }

            var acesso = MontarAcesso(site, dto);
            await _siteRepository.SalvarConectorWms(site.IdcSite, acesso.Url, acesso.Usuario,
                acesso.Senha == null ? null : _cifra.Cifrar(acesso.Senha));
        }

        public async Task<ResultadoWms> TestarConector(Site site, ConectorWmsRequest dto)
        {
            var acesso = MontarAcesso(site, dto);
            return (await Chamar(acesso, HttpMethod.Get, RotaTeste)).Resultado;
        }

        /// <summary>
        /// Avisa o WMS do site que o agendamento foi confirmado. Nunca lança: o agendamento já está salvo,
        /// e o que não foi avisado fica pendente para reenvio. Reenviar é seguro, o WMS só grava a data de novo.
        /// </summary>
        public async Task<ResultadoWms> AvisarAgendamento(long idcAgendamento)
        {
            try
            {
                var site = await _siteRepository.ObterPorAgendamento(idcAgendamento);
                if (string.IsNullOrWhiteSpace(site?.UrlWms)) return new ResultadoWms(SituacaoRespostaWms.NaoConfigurado);

                await _agendamentoRepository.AtualizarSituacaoWms(idcAgendamento, SituacaoAvisoWms.Pendente);

                var acesso = AcessoGravado(site);
                if (acesso == null) return new ResultadoWms(SituacaoRespostaWms.CredencialRecusada, SenhaIlegivel);

                var confirmacao = await _ordemRepository.ObterConfirmacaoParaWms(idcAgendamento);
                var (resultado, _) = await Chamar(acesso, HttpMethod.Post, RotaConfirmacao, confirmacao);
                if (resultado.Situacao == SituacaoRespostaWms.Sucesso)
                {
                    await _agendamentoRepository.AtualizarSituacaoWms(idcAgendamento, SituacaoAvisoWms.Avisado);
                }
                else
                {
                    _logger.LogWarning("WMS não avisado do agendamento {IdcAgendamento}: {Mensagem}", idcAgendamento, resultado.Mensagem);
                }
                return resultado;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Falha ao avisar o WMS do agendamento {IdcAgendamento}.", idcAgendamento);
                return new ResultadoWms(SituacaoRespostaWms.Falha, "Erro inesperado ao avisar o WMS.");
            }
        }

        /// <summary>
        /// Situação no WMS das ordens dos veículos em atendimento nas docas do site, numa única chamada.
        /// Nunca lança: a tela de pátio consulta em intervalos e só mostra o motivo da falha.
        /// </summary>
        public async Task<SituacaoDocasWms> ConsultarSituacaoDocas(Site site)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(site.UrlWms)) return new SituacaoDocasWms(SituacaoRespostaWms.NaoConfigurado, null, []);

                var locais = await _agendamentoRepository.ObterEmAtendimentoNasDocas(site.IdcSite);
                var pedidos = await _ordemRepository.ObterPedidosParaWms(locais.Keys.ToList());
                if (pedidos.Count == 0) return new SituacaoDocasWms(SituacaoRespostaWms.Sucesso, null, []);

                var acesso = AcessoGravado(site);
                if (acesso == null) return new SituacaoDocasWms(SituacaoRespostaWms.CredencialRecusada, SenhaIlegivel, []);

                var consulta = new ConsultaSituacaoPedidoYmsDTO(site.CodigoSite, pedidos.Select(p => p.Pedido).ToList());
                var (resultado, corpo) = await Chamar(acesso, HttpMethod.Post, RotaSituacao, consulta);
                if (resultado.Situacao != SituacaoRespostaWms.Sucesso) return new SituacaoDocasWms(resultado.Situacao, resultado.Mensagem, []);

                // O WMS devolve um item por pedido enviado, na mesma ordem.
                var situacoes = JsonSerializer.Deserialize<List<SituacaoPedidoYmsDTO>>(corpo!, JsonWms);
                if (situacoes?.Count != pedidos.Count)
                {
                    return new SituacaoDocasWms(SituacaoRespostaWms.Falha, "O WMS devolveu uma quantidade de pedidos diferente da enviada.", []);
                }

                var agendamentos = pedidos
                    .Zip(situacoes, (pedido, situacao) => (pedido.IdcAgendamento, Situacao: situacao))
                    .GroupBy(x => x.IdcAgendamento, x => x.Situacao)
                    .Select(g => new SituacaoAgendamentoWms(g.Key, locais[g.Key], g.All(s => s.Concluido), g.ToList()))
                    .ToList();
                return new SituacaoDocasWms(SituacaoRespostaWms.Sucesso, null, agendamentos);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Falha ao consultar no WMS a situação das docas do site {IdcSite}.", site.IdcSite);
                return new SituacaoDocasWms(SituacaoRespostaWms.Falha, "Erro inesperado ao consultar o WMS.", []);
            }
        }

        /// <summary>Acesso com a credencial gravada no site. Nulo se a senha gravada não puder mais ser decifrada.</summary>
        private Acesso? AcessoGravado(Site site)
        {
            var senha = site.SenhaWms == null ? null : _cifra.Decifrar(site.SenhaWms);
            return site.SenhaWms != null && senha == null ? null : new Acesso(site.UrlWms!, site.UsuarioWms, senha);
        }

        /// <summary>Corpo vem preenchido só quando o WMS responde com sucesso.</summary>
        private async Task<(ResultadoWms Resultado, string? Corpo)> Chamar(Acesso acesso, HttpMethod metodo, string rota, object? corpo = null)
        {
            using var requisicao = new HttpRequestMessage(metodo, $"{acesso.Url}/{rota}");
            if (corpo != null) requisicao.Content = JsonContent.Create(corpo);

            if (!string.IsNullOrEmpty(acesso.Usuario))
            {
                var credencial = Convert.ToBase64String(Encoding.UTF8.GetBytes($"{acesso.Usuario}:{acesso.Senha}"));
                requisicao.Headers.Authorization = new AuthenticationHeaderValue("Basic", credencial);
            }

            using var limite = new CancellationTokenSource(TempoLimite);
            try
            {
                using var resposta = await _httpClientFactory.CreateClient(nameof(WmsService)).SendAsync(requisicao, limite.Token);
                if (resposta.IsSuccessStatusCode)
                {
                    return (new ResultadoWms(SituacaoRespostaWms.Sucesso), await resposta.Content.ReadAsStringAsync(limite.Token));
                }

                var falha = resposta.StatusCode switch
                {
                    HttpStatusCode.Unauthorized => new ResultadoWms(SituacaoRespostaWms.CredencialRecusada, "O WMS recusou o usuário ou a senha."),
                    HttpStatusCode.NotFound => new ResultadoWms(SituacaoRespostaWms.Falha,
                        "O endereço respondeu, mas não tem a rota de integração com o Planner. Confira a URL, a versão e o perfil da API do WMS."),
                    _ => new ResultadoWms(SituacaoRespostaWms.Falha,
                        LerMensagem(await resposta.Content.ReadAsStringAsync(limite.Token)) ?? $"O WMS respondeu com erro {(int)resposta.StatusCode}.")
                };
                return (falha, null);
            }
            catch (OperationCanceledException) when (limite.IsCancellationRequested)
            {
                return (new ResultadoWms(SituacaoRespostaWms.Falha, $"O WMS não respondeu em {TempoLimite.TotalSeconds:0} segundos."), null);
            }
            catch (Exception ex) when (ex is HttpRequestException or OperationCanceledException)
            {
                _logger.LogWarning(ex, "Sem conexão com o WMS em {Url}.", acesso.Url);
                return (new ResultadoWms(SituacaoRespostaWms.Falha, $"Não foi possível conectar ao WMS em {acesso.Url}."), null);
            }
        }

        /// <summary>O WMS devolve erro como { "Code": 0, "Message": "motivo" }.</summary>
        private static string? LerMensagem(string corpo)
        {
            try
            {
                using var json = JsonDocument.Parse(corpo);
                return json.RootElement.ValueKind == JsonValueKind.Object
                    && json.RootElement.TryGetProperty("Message", out var mensagem)
                    && mensagem.ValueKind == JsonValueKind.String
                        ? mensagem.GetString()
                        : null;
            }
            catch (JsonException)
            {
                return null;
            }
        }

        private Acesso MontarAcesso(Site site, ConectorWmsRequest dto)
        {
            var url = dto.Url?.Trim().TrimEnd('/');
            if (!Uri.TryCreate(url, UriKind.Absolute, out var endereco)
                || (endereco.Scheme != Uri.UriSchemeHttp && endereco.Scheme != Uri.UriSchemeHttps))
            {
                throw new BadRequestException("URL do WMS inválida. Exemplo: http://servidor:8091");
            }

            var usuario = string.IsNullOrWhiteSpace(dto.Usuario) ? null : dto.Usuario.Trim();
            if (usuario == null) return new Acesso(url, null, null);

            var senha = dto.Senha;
            if (string.IsNullOrEmpty(senha) && site.SenhaWms != null)
            {
                // A senha gravada só vale para o mesmo endereço e usuário: senão ela poderia ser enviada a outro servidor.
                if (url != site.UrlWms || usuario != site.UsuarioWms)
                {
                    throw new BadRequestException("Informe a senha novamente ao trocar a URL ou o usuário.");
                }
                senha = _cifra.Decifrar(site.SenhaWms);
            }

            if (string.IsNullOrEmpty(senha)) throw new BadRequestException("Informe a senha do WMS.");
            return new Acesso(url, usuario, senha);
        }
    }
}
