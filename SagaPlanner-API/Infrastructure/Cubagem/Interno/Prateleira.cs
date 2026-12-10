namespace SagaPlanner_API.Infrastructure.Cubagem
{
    // Camada horizontal do compartimento. Tem a altura da caixa que a abriu.
    public class Prateleira
    {
        public decimal InicioY { get; set; }
        public decimal Altura { get; set; }
        public Guilhotina2D Piso { get; private set; }

        public Prateleira(decimal inicioY, decimal altura, decimal largura, decimal comprimento)
        {
            InicioY = inicioY;
            Altura = altura;
            Piso = new Guilhotina2D(largura, comprimento);
        }

        public override string ToString()
        {
            return $"Prateleira(InicioY: {InicioY}, Altura: {Altura})";
        }
    }
}
