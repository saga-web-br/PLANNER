namespace SagaPlanner_API.Infrastructure.Cubagem
{
    public interface IAlgoritmoCubagem
    {
        // Posiciona as caixas na ordem recebida. As que couberem saem com Alocado = true.
        void Inserir(IEnumerable<Cuboide> caixas);
    }
}
