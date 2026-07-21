namespace SagaPlanner_API.Domain.Exceptions
{
    // Erro não encontrado.
    public class NotFoundException : Exception
    {
        public NotFoundException(string message) : base(message)
        {
        }
    }
}
