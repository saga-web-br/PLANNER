namespace SagaPlanner_API.Infrastructure.Cubagem
{
    // Área no piso de uma prateleira. X = largura, Z = comprimento.
    public class Retangulo
    {
        public decimal Largura { get; set; }
        public decimal Comprimento { get; set; }
        public decimal X { get; set; }
        public decimal Z { get; set; }
        internal bool Alocado { get; set; }

        public Retangulo() { }

        public Retangulo(decimal largura, decimal comprimento, decimal x, decimal z)
        {
            Largura = largura;
            Comprimento = comprimento;
            X = x;
            Z = z;
        }

        public override string ToString()
        {
            return $"Retangulo(X: {X}, Z: {Z}, Largura: {Largura}, Comprimento: {Comprimento})";
        }
    }
}
