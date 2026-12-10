namespace SagaPlanner_API.Infrastructure.Cubagem
{
    // Como escolher o espaço livre (3D) para uma caixa.
    public enum CriterioEspacoLivre
    {
        MenorAltura
    }

    // Como escolher o retângulo livre no piso de uma prateleira (2D).
    public enum CriterioRetanguloLivre
    {
        MelhorArea,
        MelhorLadoMenor
    }

    // Em qual direção cortar a sobra depois de posicionar uma caixa.
    public enum CriterioDivisao
    {
        MenorSobra,
        MaiorSobra,
        MenorEixo,
        MaiorEixo
    }

    // Em qual prateleira (camada horizontal) tentar colocar a caixa.
    public enum CriterioPrateleira
    {
        UltimaAberta,       // Sempre tenta a última prateleira aberta.
        PrimeiraQueCouber   // Testa todas e usa a primeira em que couber.
    }
}
