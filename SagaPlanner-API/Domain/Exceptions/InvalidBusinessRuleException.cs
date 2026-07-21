namespace SagaPlanner_API.Domain.Exceptions
{
    // Exceção para regras de negócio inválidas. (Ex.: Agendamento com veículo já ocupado, e outras operações inválidas)
    public class InvalidBusinessRuleException : Exception
    {
        public InvalidBusinessRuleException(string message) : base(message)
        {
        }
    }
}