using System.Globalization;
using System.Text.Json;

namespace SagaPlanner_API.Application.Services
{
    public class JsonLocalizationService
    {
        private readonly Dictionary<string, string> _translations;

        public JsonLocalizationService(IHttpContextAccessor httpContextAccessor)
        {
            var lang = httpContextAccessor.HttpContext?.Request.Headers["Accept-Language"].ToString() ?? "pt";

            // fallback se não houver arquivo do idioma
            var cultureFile = Path.Combine(Directory.GetCurrentDirectory(), "Presentation/Resources", $"{lang}.json");
            if (!File.Exists(cultureFile))
            {
                cultureFile = Path.Combine(Directory.GetCurrentDirectory(), "Presentation/Resources", "pt.json");
            }

            var json = File.ReadAllText(cultureFile);
            _translations = JsonSerializer.Deserialize<Dictionary<string, string>>(json)
                ?? new Dictionary<string, string>();
        }

        public string this[string key] => _translations.ContainsKey(key) ? _translations[key] : key;
    }
}
