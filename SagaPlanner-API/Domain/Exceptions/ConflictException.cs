namespace SagaPlanner_API.Domain.Exceptions
{
    // Exceção para conflitos, como duplicação de recursos ou estados inválidos. (Ex.: Tentativa de criar um objeto com idc de outro que já existe)
    public class ConflictException : Exception
    {
        public ConflictException(string message) : base(message)
        {
        }
    }
}