namespace SagaPlanner_API.Application.DTOs.Wms
{
    public enum SituacaoRespostaWms
    {
        /// <summary>O site não tem conector: nada foi enviado.</summary>
        NaoConfigurado = 0,
        Sucesso = 1,
        /// <summary>Usuário ou senha recusados: é preciso informar a credencial de novo.</summary>
        CredencialRecusada = 2,
        Falha = 3
    }

    /// <summary>Valores de AGD_MOVAGDCRG.IDCSITWMS. Nulo: site sem conector.</summary>
    public enum SituacaoAvisoWms
    {
        Pendente = 1,
        Avisado = 2
    }

    public record ResultadoWms(SituacaoRespostaWms Situacao, string? Mensagem = null);
}
