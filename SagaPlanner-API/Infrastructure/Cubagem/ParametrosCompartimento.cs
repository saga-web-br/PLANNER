namespace SagaPlanner_API.Infrastructure.Cubagem
{
    // Medidas e peso máximo do compartimento de carga (o baú do caminhão).
    public class ParametrosCompartimento
    {
        public decimal Largura { get; }
        public decimal Altura { get; }
        public decimal Comprimento { get; }
        public decimal PesoMaximo { get; }

        public ParametrosCompartimento(decimal largura, decimal altura, decimal comprimento, decimal pesoMaximo)
        {
            Largura = largura;
            Altura = altura;
            Comprimento = comprimento;
            PesoMaximo = pesoMaximo;
        }
    }
}
