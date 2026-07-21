namespace SagaPlanner_API.Application.DTOs.Agendamento.Shared
{
    public enum SituacaoAgendamento
    {
        AguardandoConfirmacao = 1,
        Confirmado = 2,
        Cancelado = 3,
        Aguardando = 4,
        EmAtendimento = 5,
        Finalizado = 6,
    }
}
