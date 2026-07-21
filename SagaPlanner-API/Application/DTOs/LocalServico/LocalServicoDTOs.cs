namespace SagaPlanner_API.Application.DTOs.LocalServico
{
    // DTOs de entrada
    public record PesagemDTO(int Peso, string? Observacao);

    public record ChecklistDTO(
        bool Status,
        string? Observacao
    );

    public record ChecklistDetalhadoDTO(
        int? IdcChecklist,
        int IdcLocalAtividade,
        int IdcUsuario,
        List<RespostaChecklistDTO> Respostas,
        string ObservacaoGeral
    );

    public record FinalizarBoxDTO();

    public record RespostaChecklistDTO(
        int IdcPerChkLst,
        int IdcPerguntaResposta,
        string? ObservacaoResposta
    );

    // DTOs de resposta
    public record PesagemResultadoDTO(
        int Peso,
        string Status,
        DateTime DataExecucao,
        string? Observacao
    );

    public record ChecklistResultadoDTO(
        bool StatusChecklist,
        string Status,
        DateTime DataExecucao,
        string? Observacao,
        int? IdcChecklist
    );

    public record ChecklistDetalhadoResultado(
        int Pontuacao,
        int PontuacaoMaxima,
        string Status,
        DateTime DataExecucao,
        List<RespostaProcessadaDTO> RespostasProcessadas
    );

    public record RespostaProcessadaDTO(
        int IdcPergunta,
        string TextoPergunta,
        string TextoResposta,
        int Pontos,
        string? ObservacaoResposta
    );

    // DTO genérico para retorno
    public record AtendimentoResultado(
        string TipoAtendimento,
        string Status,
        DateTime DataExecucao,
        object Dados
    );
}
