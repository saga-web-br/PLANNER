using Microsoft.AspNetCore.Mvc.ModelBinding;

/// <summary>
/// Resume os erros de validação em uma frase, para o 400 automático também ter o campo "error"
/// que os demais erros da API já devolvem.
/// </summary>
public static class MensagemValidacao
{
    public static string Resumir(ModelStateDictionary modelState)
    {
        var erros = modelState
            .SelectMany(campo => campo.Value!.Errors.Select(erro => (Campo: campo.Key, Mensagem: erro.ErrorMessage)))
            .ToList();

        // Chave vazia ou iniciada por "$" é falha ao ler o JSON. A mensagem original expõe tipos internos,
        // e os outros erros (parâmetro do corpo ausente) são só consequência dela.
        var errosDeLeitura = erros.Where(e => e.Campo == "" || e.Campo.StartsWith('$')).ToList();

        var mensagens = errosDeLeitura.Count > 0
            ? errosDeLeitura.Select(e => e.Campo.StartsWith("$.")
                ? $"Valor inválido no campo '{e.Campo[2..]}'."
                : "JSON inválido ou sem campos obrigatórios.")
            : erros.Select(e => e.Mensagem).Where(m => !string.IsNullOrWhiteSpace(m));

        var resumo = string.Join(" ", mensagens.Distinct());
        return resumo == "" ? "Dados inválidos." : resumo;
    }
}
