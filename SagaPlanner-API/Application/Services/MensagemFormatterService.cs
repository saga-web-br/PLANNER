using Microsoft.EntityFrameworkCore.Metadata.Internal;
using System.Reflection;
using System.Text.RegularExpressions;

namespace SagaPlanner_API.Services
{
    public class MensagemFormatterService
    {
        private static readonly Regex placeholderRegex = new Regex(@"\{{([a-zA-Z0-9_.]+)\}}");

        public string FormatarMensagem(string template, object dataContext)
        {
            if (string.IsNullOrEmpty(template) || dataContext == null)
            {
                return template;
            }

            return placeholderRegex.Replace(template, match =>
            {
                string caminhoPropriedade = match.Groups[1].Value;
                try
                {
                    object? valor = GetPropertyValue(dataContext, caminhoPropriedade);
                    return valor?.ToString() ?? string.Empty;
                }
                catch (ArgumentException)
                {
                    return match.Value;
                }
            });
        }

        private object? GetPropertyValue(object fonte, string caminhoPropriedade)
        {
            var propriedades = caminhoPropriedade.Split(".");
            var objetoAtual = fonte;

            foreach (var propriedade in propriedades)
            {
                if (objetoAtual == null) return null;

                var type = objetoAtual.GetType();
                var propriedadeInfo = type.GetProperty(propriedade, BindingFlags.Public | BindingFlags.Instance | BindingFlags.IgnoreCase);

                if (propriedadeInfo == null)
                {
                    throw new ArgumentException($"Propriedade '{propriedadeInfo}' não encontrada no tipo '{type.Name}'.");
                }

                objetoAtual = propriedadeInfo.GetValue(objetoAtual);
            }

            return objetoAtual;
        }
    }
}

