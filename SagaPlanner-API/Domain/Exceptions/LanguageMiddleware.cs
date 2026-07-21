using System.Globalization;

namespace SagaPlanner_API.Domain.Exceptions
{
    public class LanguageMiddleware
    {
        private readonly RequestDelegate _next;

        public LanguageMiddleware(RequestDelegate next)
        {
            _next = next;
        }

        public async Task Invoke(HttpContext context)
        {
            var lang = context.Request.Headers["Accept-Language"].ToString() ?? "pt-BR";
            try
            {
                var culture = new CultureInfo(lang);
                CultureInfo.CurrentCulture = culture;
                CultureInfo.CurrentUICulture = culture;
            }
            catch
            {
                CultureInfo.CurrentCulture = new CultureInfo("pt-BR");
                CultureInfo.CurrentUICulture = new CultureInfo("pt-BR");
            }

            await _next(context);
        }
    }
}
