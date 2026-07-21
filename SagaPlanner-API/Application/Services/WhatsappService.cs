using System.Diagnostics;
using System.Net.Http;
using System.Collections.Generic;
using System.Collections.Concurrent;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using System.Linq;

namespace SagaPlanner_API.Application.Services
{
    public class WhatsappService
    {
        private readonly HttpClient _httpClient;
        private readonly string _whatsappApiUrl = "http://11.0.2.68:8080/message/sendText/whatsApp%20Evolution-API";
        private readonly string _apiKey = "429683C4C977415CAAFCCE10F7D57E11";

        public WhatsappService()
        {
            _httpClient = new HttpClient();
            _httpClient.DefaultRequestHeaders.Clear();
            _httpClient.DefaultRequestHeaders.Add("apikey", _apiKey);
            _httpClient.DefaultRequestHeaders.TryAddWithoutValidation("Content-Type", "application/json");
        }

        public async Task EnviarMensagem(string numero, string mensagem)
        {
            if (numero == "") return;
            var potentialNumbers = GetPotentialPhoneNumbers(numero);
            var exceptions = new ConcurrentBag<Exception>();

            var sendTasks = potentialNumbers.Select(async num =>
            {
                if (string.IsNullOrEmpty(num))
                {
                    return;
                }

                var payload = new { number = num, text = mensagem };
                var json = JsonSerializer.Serialize(payload);
                var content = new StringContent(json, Encoding.UTF8, "application/json");

                try
                {
                    var response = await _httpClient.PostAsync(_whatsappApiUrl, content);
                    var body = await response.Content.ReadAsStringAsync();
                    Console.WriteLine($"[WhatsAppService] Status: {response.StatusCode}");
                    Console.WriteLine($"[WhatsAppService] Resposta: {body}");
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"[WhatsAppService] Erro: {ex.Message}");
                }
            });

            await Task.WhenAll(sendTasks);

            if (potentialNumbers.Any() && exceptions.Count == potentialNumbers.Count())
            {
                throw new Exception($"Failed to send WhatsApp message to any variation of the number {numero}. See inner exceptions for details.", new AggregateException(exceptions));
            }
        }

        private List<string> GetPotentialPhoneNumbers(string numero)
        {
            string numeroLimpo = Regex.Replace(numero ?? string.Empty, @"[^\d]", "");
            var numbers = new HashSet<string>();

            if (string.IsNullOrEmpty(numeroLimpo))
                return new List<string>();

            if (!numeroLimpo.StartsWith("55"))
                numeroLimpo = "55" + numeroLimpo;

            if (numeroLimpo.Length < 6)
                return new List<string>();

            string ddd = numeroLimpo.Substring(2, 2);
            string restante = numeroLimpo.Substring(4);

            if (restante.Length == 8)
            {
                restante = "9" + restante;
            }
            string numeroFinal = $"55{ddd}{restante}";

            numbers.Add(numeroFinal);

            return numbers.ToList();
        }
    }
}