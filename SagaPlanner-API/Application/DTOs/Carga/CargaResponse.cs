namespace SagaPlanner_API.Application.DTOs.Carga
{
    public class CargaResponse
    {
        public List<CaminhaoCarregado> Caminhoes { get; set; } = new();
        public List<CaixaNaoAlocada> NaoAlocadas { get; set; } = new();
    }

    public class CaminhaoCarregado
    {
        public string Id { get; set; } = string.Empty;
        public decimal Largura { get; set; }
        public decimal Altura { get; set; }
        public decimal Comprimento { get; set; }
        public decimal PesoMaximo { get; set; }
        public decimal PesoCarregado { get; set; }
        public decimal PercentualVolume { get; set; }
        public decimal PercentualPeso { get; set; }
        public List<CaixaAlocada> Caixas { get; set; } = new();
    }

    // X = largura, Y = altura, Z = comprimento. A posição é o canto de menor coordenada da caixa,
    // e Largura/Altura/Comprimento já consideram o giro aplicado.
    public class CaixaAlocada
    {
        public string Id { get; set; } = string.Empty;
        public decimal X { get; set; }
        public decimal Y { get; set; }
        public decimal Z { get; set; }
        public decimal Largura { get; set; }
        public decimal Altura { get; set; }
        public decimal Comprimento { get; set; }
        public decimal Peso { get; set; }
    }

    public class CaixaNaoAlocada
    {
        public string Id { get; set; } = string.Empty;
        public int Quantidade { get; set; }
        public string Motivo { get; set; } = string.Empty;
    }
}
