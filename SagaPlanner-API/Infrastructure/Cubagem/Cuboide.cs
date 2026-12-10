namespace SagaPlanner_API.Infrastructure.Cubagem
{
    // Uma caixa a posicionar dentro do compartimento. X = largura, Y = altura, Z = comprimento.
    public class Cuboide
    {
        public decimal Largura { get; set; }
        public decimal Altura { get; set; }
        public decimal Comprimento { get; set; }
        public decimal X { get; set; }
        public decimal Y { get; set; }
        public decimal Z { get; set; }
        public decimal Peso { get; set; }
        // Dado livre de quem chama, para identificar a caixa no resultado.
        public object Referencia { get; set; } = null!;
        // Alteração em relação à lib original: o giro vertical é por caixa, não global.
        public bool PodeTombar { get; set; }
        internal bool Alocado { get; set; }

        public Cuboide() { }

        public Cuboide(decimal largura, decimal altura, decimal comprimento)
        {
            Largura = largura;
            Altura = altura;
            Comprimento = comprimento;
        }

        public override string ToString()
        {
            return $"Cuboide(X: {X}, Y: {Y}, Z: {Z}, Largura: {Largura}, Altura: {Altura}, " +
                   $"Comprimento: {Comprimento}, Peso: {Peso}, Referencia: {Referencia})";
        }
    }
}
