using System.Text.Json;

namespace SagaPlanner_API.Application.Services
{
    public class IbgeService
    {
        private readonly HttpClient _httpClient;

        public IbgeService(HttpClient httpClient)
        {
            _httpClient = httpClient;
            _httpClient.BaseAddress = new Uri("https://servicodados.ibge.gov.br/api/v1/localidades/");
        }

        public async Task<List<UF>> GetEstadosAsync()
        {
            var response = await _httpClient.GetAsync("estados");
            response.EnsureSuccessStatusCode();

            var json = await response.Content.ReadAsStringAsync();
            return JsonSerializer.Deserialize<List<UF>>(json, new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            });
        }
    }

    public class UF
    {
        public int Id { get; set; }
        public string Sigla { get; set; }
        public string Nome { get; set; }
    }
}
