namespace SagaPlanner_API.Domain.Exceptions
{
    // Parâmetros inválidos ou não reconhecidos.
    public class BadRequestException : Exception
    {
        public BadRequestException(string message) : base(message)
        {
        }
    }
}