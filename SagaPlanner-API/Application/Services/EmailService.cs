using Microsoft.Extensions.Options;
using SagaPlanner_API.Application.DTOs.Settings;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;


namespace SagaPlanner_API.Application.Services
    {
        public class EmailService
        {
            private readonly AzureSettings _settings;
            private readonly HttpClient _httpClient;
            private string? _accessToken;
            private static readonly Lazy<SemaphoreSlim> _semaphore = new(() => new SemaphoreSlim(1, 1));
            private DateTime _tokenExpiry = DateTime.UtcNow;

            public EmailService(IOptions<AzureSettings> settings, HttpClient httpClient)
            {
                _settings = settings.Value;
                _httpClient = httpClient;
            }

            private async Task<string> ObterAccessTokenAsync()
            {
                if (string.IsNullOrEmpty(_accessToken) || DateTime.UtcNow >= _tokenExpiry)
                {
                    await _semaphore.Value.WaitAsync();
                    try
                    {
                        if (string.IsNullOrEmpty(_accessToken) || DateTime.UtcNow >= _tokenExpiry)
                        {
                            string tokenEndpoint = $"https://login.microsoftonline.com/{_settings.TenantId}/oauth2/v2.0/token";
                            var tokenRequestContent = new FormUrlEncodedContent(new[]
                            {
                            new KeyValuePair<string, string>("grant_type", "client_credentials"),
                            new KeyValuePair<string, string>("client_id", _settings.ClientId),
                            new KeyValuePair<string, string>("client_secret", _settings.ClientSecret),
                            new KeyValuePair<string, string>("scope", "https://graph.microsoft.com/.default"),
                        });

                            HttpResponseMessage tokenResponseMsg = await _httpClient.PostAsync(tokenEndpoint, tokenRequestContent);
                            tokenResponseMsg.EnsureSuccessStatusCode();

                            string tokenResponseContent = await tokenResponseMsg.Content.ReadAsStringAsync();
                            var tokenResponse = JsonSerializer.Deserialize<JsonElement>(tokenResponseContent);

                            _accessToken = tokenResponse.GetProperty("access_token").GetString()
                                            ?? throw new InvalidOperationException("O token de acesso não foi retornado pela API.");

                            int expiresIn = tokenResponse.GetProperty("expires_in").GetInt32();
                            _tokenExpiry = DateTime.UtcNow.AddSeconds(expiresIn - 60);
                        }
                    }
                    finally
                    {
                        _semaphore.Value.Release();
                    }
                }
                return _accessToken!;
            }

            public async Task Enviar(string destinatario, string subject, string body)
            {
                await Enviar(new[] { destinatario }, subject, body);
            }

            public async Task Enviar(IEnumerable<string> destinatarios, string subject, string body)
            {
                var destinatariosUnicos = destinatarios
                    .Where(email => !string.IsNullOrWhiteSpace(email))
                    .Distinct(StringComparer.OrdinalIgnoreCase)
                    .ToList();

                if (!destinatariosUnicos.Any())
                {
                    return;
                }

                string accessToken = await ObterAccessTokenAsync();
                string sendMailEndpoint = $"https://graph.microsoft.com/v1.0/users/{_settings.MailUser}/sendMail";

                var messagePayload = new
                {
                    message = new
                    {
                        subject,
                        body = new { contentType = "HTML", content = body },
                        toRecipients = destinatariosUnicos.Select(d => new { emailAddress = new { address = d } }).ToArray()
                    },
                    saveToSentItems = "true"
                };

                var jsonMessage = JsonSerializer.Serialize(messagePayload);
                var content = new StringContent(jsonMessage, Encoding.UTF8, "application/json");

                using var request = new HttpRequestMessage(HttpMethod.Post, sendMailEndpoint);
                request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);
                request.Content = content;

                HttpResponseMessage sendMailResponse = await _httpClient.SendAsync(request);

                if (!sendMailResponse.IsSuccessStatusCode)
                {
                    string errorContent = await sendMailResponse.Content.ReadAsStringAsync();
                    throw new HttpRequestException($"Falha ao enviar e-mail. Status: {sendMailResponse.StatusCode}. Detalhes: {errorContent}");
                }
            }
        }
    }
