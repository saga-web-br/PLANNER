namespace SagaPlanner_API.Infrastructure.Cubagem
{
    // Divide o piso de uma prateleira em retângulos livres, sempre com cortes de ponta a ponta (guilhotina).
    public class Guilhotina2D
    {
        private readonly decimal _largura;
        private readonly decimal _comprimento;
        private readonly IList<Retangulo> _ocupados;
        private readonly IList<Retangulo> _livres;

        public Guilhotina2D(decimal largura, decimal comprimento)
        {
            _largura = largura;
            _comprimento = comprimento;
            _ocupados = new List<Retangulo>();
            _livres = new List<Retangulo>();
            AdicionarLivre(new Retangulo(_largura, _comprimento, 0, 0));
        }

        // Procura onde o retângulo cabe, sem ocupar o espaço. Para efetivar, use Ocupar.
        public void Localizar(Retangulo retangulo, CriterioRetanguloLivre criterio, out int indiceLivre)
        {
            decimal largura = retangulo.Largura;
            decimal comprimento = retangulo.Comprimento;
            decimal melhorNota = decimal.MaxValue;
            indiceLivre = -1;

            // Testa cada retângulo livre e fica com o melhor.
            for (int indice = 0; indice < _livres.Count; ++indice)
            {
                // Encaixe exato sem girar: escolhe na hora.
                var livre = _livres[indice];
                if (largura == livre.Largura &&
                    comprimento == livre.Comprimento)
                {
                    retangulo.Alocado = true;
                    retangulo.X = livre.X;
                    retangulo.Z = livre.Z;
                    retangulo.Largura = largura;
                    retangulo.Comprimento = comprimento;
                    indiceLivre = indice;
                    break;
                }
                // Encaixe exato girado: também escolhe na hora.
                else if (comprimento == livre.Largura &&
                        largura == livre.Comprimento)
                {
                    retangulo.Alocado = true;
                    retangulo.X = livre.X;
                    retangulo.Z = livre.Z;
                    retangulo.Largura = comprimento;
                    retangulo.Comprimento = largura;
                    indiceLivre = indice;
                    break;
                }
                // Cabe sem girar?
                if (largura <= livre.Largura &&
                    comprimento <= livre.Comprimento)
                {
                    decimal nota = Pontuar(retangulo, livre, criterio);

                    if (nota < melhorNota)
                    {
                        retangulo.Alocado = true;
                        retangulo.X = livre.X;
                        retangulo.Z = livre.Z;
                        retangulo.Largura = largura;
                        retangulo.Comprimento = comprimento;
                        melhorNota = nota;
                        indiceLivre = indice;
                    }
                }
                // Cabe girado?
                if (comprimento <= livre.Largura &&
                    largura <= livre.Comprimento)
                {
                    decimal nota = Pontuar(retangulo, livre, criterio);

                    if (nota < melhorNota)
                    {
                        retangulo.Alocado = true;
                        retangulo.X = livre.X;
                        retangulo.Z = livre.Z;
                        retangulo.Largura = comprimento;
                        retangulo.Comprimento = largura;
                        melhorNota = nota;
                        indiceLivre = indice;
                    }
                }
            }
        }

        public void Ocupar(Retangulo retangulo, CriterioDivisao criterio, int indiceLivre)
        {
            // Remove o espaço consumido pelo novo retângulo.
            if (indiceLivre < 0)
                throw new ArithmeticException("índice do retângulo livre menor que zero");
            Dividir(_livres[indiceLivre], retangulo, criterio);
            _livres.RemoveAt(indiceLivre);

            // Registra o retângulo ocupado.
            _ocupados.Add(retangulo);
        }

        public bool EstaVazia()
        {
            return _ocupados.Count == 0;
        }

        // Quanto menor a nota, melhor.
        private static decimal Pontuar(Retangulo retangulo, Retangulo livre, CriterioRetanguloLivre criterio)
        {
            switch (criterio)
            {
                case CriterioRetanguloLivre.MelhorArea:
                    return PontuarMelhorArea(retangulo, livre);
                case CriterioRetanguloLivre.MelhorLadoMenor:
                    return PontuarMelhorLadoMenor(retangulo, livre);
                default:
                    throw new NotSupportedException($"critério de retângulo não suportado: {criterio}");
            }
        }

        private static decimal PontuarMelhorArea(Retangulo retangulo, Retangulo livre)
        {
            return livre.Largura * livre.Comprimento - retangulo.Largura * retangulo.Comprimento;
        }

        // Como na lib original, as duas sobras usam a largura. O CargaService não usa este critério.
        private static decimal PontuarMelhorLadoMenor(Retangulo retangulo, Retangulo livre)
        {
            decimal sobraHorizontal = Math.Abs(livre.Largura - retangulo.Largura);
            decimal sobraVertical = Math.Abs(livre.Largura - retangulo.Largura);
            decimal sobra = Math.Min(sobraHorizontal, sobraVertical);
            return sobra;
        }

        private void Dividir(Retangulo livre, Retangulo ocupado, CriterioDivisao criterio)
        {
            // Medidas da sobra.
            decimal sobraLargura = livre.Largura - ocupado.Largura;
            decimal sobraComprimento = livre.Comprimento - ocupado.Comprimento;

            // A sobra fica em formato de L e precisa ser cortada em dois retângulos separados,
            // com um único corte horizontal ou vertical.
            bool corteHorizontal;
            switch (criterio)
            {
                case CriterioDivisao.MenorSobra:
                    corteHorizontal = (sobraLargura <= sobraComprimento);
                    break;
                case CriterioDivisao.MaiorSobra:
                    corteHorizontal = (sobraLargura > sobraComprimento);
                    break;
                case CriterioDivisao.MenorEixo:
                    corteHorizontal = (livre.Largura <= livre.Comprimento);
                    break;
                case CriterioDivisao.MaiorEixo:
                    corteHorizontal = (livre.Largura > livre.Comprimento);
                    break;
                default:
                    throw new NotSupportedException($"critério de divisão não suportado: {criterio}");
            }

            DividirNoEixo(livre, ocupado, corteHorizontal);
        }

        private void DividirNoEixo(Retangulo livre, Retangulo ocupado, bool corteHorizontal)
        {
            // Monta os dois novos retângulos livres.
            var atras = new Retangulo();
            atras.X = livre.X;
            atras.Z = livre.Z + ocupado.Comprimento;
            atras.Comprimento = livre.Comprimento - ocupado.Comprimento;

            var aoLado = new Retangulo();
            aoLado.X = livre.X + ocupado.Largura;
            aoLado.Z = livre.Z;
            aoLado.Largura = livre.Largura - ocupado.Largura;

            if (corteHorizontal)
            {
                atras.Largura = livre.Largura;
                aoLado.Comprimento = ocupado.Comprimento;
            }
            else // Corte vertical
            {
                atras.Largura = ocupado.Largura;
                aoLado.Comprimento = livre.Comprimento;
            }

            // Só guarda os que têm área.
            if (atras.Largura > 0 && atras.Comprimento > 0)
                AdicionarLivre(atras);
            if (aoLado.Largura > 0 && aoLado.Comprimento > 0)
                AdicionarLivre(aoLado);
        }

        private void AdicionarLivre(Retangulo livre)
        {
            if (livre.X < 0 || livre.Z < 0)
            {
                throw new ArithmeticException(
                    $"falha ao adicionar retângulo livre: posição negativa, retângulo: {livre}");
            }
            if (livre.X + livre.Largura > _largura ||
                livre.Z + livre.Comprimento > _comprimento)
            {
                throw new ArithmeticException(
                    $"falha ao adicionar retângulo livre: fora da área, retângulo: {livre}");
            }
            _livres.Add(livre);
        }
    }
}
