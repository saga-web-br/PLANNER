namespace SagaPlanner_API.Infrastructure.Cubagem
{
    // Divide o compartimento em blocos livres, sempre com cortes de ponta a ponta (guilhotina 3D).
    public class AlgoritmoGuilhotina : IAlgoritmoCubagem
    {
        private readonly ParametrosCompartimento _parametros;
        private readonly CriterioEspacoLivre _criterioEspaco;
        private readonly CriterioDivisao _criterioDivisao;
        private readonly IList<Cuboide> _ocupadas;
        private readonly IList<Cuboide> _livres;

        public AlgoritmoGuilhotina(
            ParametrosCompartimento parametros,
            CriterioEspacoLivre criterioEspaco,
            CriterioDivisao criterioDivisao)
        {
            _parametros = parametros;
            _criterioEspaco = criterioEspaco;
            _criterioDivisao = criterioDivisao;
            _ocupadas = new List<Cuboide>();
            _livres = new List<Cuboide>();
            AdicionarLivre(new Cuboide(parametros.Largura, parametros.Altura, parametros.Comprimento));
        }

        public void Inserir(IEnumerable<Cuboide> caixas)
        {
            foreach (var caixa in caixas)
            {
                Inserir(caixa, _criterioEspaco, _criterioDivisao);
            }
        }

        private void Inserir(Cuboide caixa, CriterioEspacoLivre criterioEspaco, CriterioDivisao criterioDivisao)
        {
            // Passaria do peso máximo?
            if (caixa.Peso + _ocupadas.Sum(x => x.Peso) > _parametros.PesoMaximo)
                return;

            // Procura onde colocar a caixa.
            var indiceLivre = 0;
            ProcurarPosicao(caixa, criterioEspaco, out indiceLivre);

            // Sem espaço suficiente.
            if (!caixa.Alocado)
                return;

            // Remove o espaço consumido pela caixa.
            if (indiceLivre < 0)
                throw new ArithmeticException("índice do espaço livre menor que zero");
            Dividir(_livres[indiceLivre], caixa, criterioDivisao);
            _livres.RemoveAt(indiceLivre);

            // Registra a caixa ocupada.
            _ocupadas.Add(caixa);
        }

        private void ProcurarPosicao(Cuboide caixa, CriterioEspacoLivre criterio, out int indiceLivre)
        {
            var largura = caixa.Largura;
            var altura = caixa.Altura;
            var comprimento = caixa.Comprimento;
            var melhorNota = decimal.MaxValue;
            indiceLivre = -1;

            // Testa a caixa em cada espaço livre, em todos os giros permitidos, e fica com o melhor.
            // Os comentários de cada bloco seguem a ordem Largura x Altura x Comprimento.
            for (int indice = 0; indice < _livres.Count; ++indice)
            {
                var livre = _livres[indice];

                // Largura x Altura x Comprimento (sem giro)
                if (largura <= livre.Largura &&
                    altura <= livre.Altura &&
                    comprimento <= livre.Comprimento)
                {
                    var nota = Pontuar(caixa, livre, criterio);
                    if (nota < melhorNota)
                    {
                        caixa.Alocado = true;
                        caixa.X = livre.X;
                        caixa.Y = livre.Y;
                        caixa.Z = livre.Z;
                        caixa.Largura = largura;
                        caixa.Altura = altura;
                        caixa.Comprimento = comprimento;
                        melhorNota = nota;
                        indiceLivre = indice;
                    }
                }

                // Largura x Comprimento x Altura (tombada)
                if (largura <= livre.Largura &&
                    comprimento <= livre.Altura &&
                    altura <= livre.Comprimento &&
                    caixa.PodeTombar)
                {
                    var nota = Pontuar(caixa, livre, criterio);
                    if (nota < melhorNota)
                    {
                        caixa.Alocado = true;
                        caixa.X = livre.X;
                        caixa.Y = livre.Y;
                        caixa.Z = livre.Z;
                        caixa.Largura = largura;
                        caixa.Altura = comprimento;
                        caixa.Comprimento = altura;
                        melhorNota = nota;
                        indiceLivre = indice;
                    }
                }

                // Comprimento x Altura x Largura (girada na horizontal)
                if (comprimento <= livre.Largura &&
                    altura <= livre.Altura &&
                    largura <= livre.Comprimento)
                {
                    var nota = Pontuar(caixa, livre, criterio);
                    if (nota < melhorNota)
                    {
                        caixa.Alocado = true;
                        caixa.X = livre.X;
                        caixa.Y = livre.Y;
                        caixa.Z = livre.Z;
                        caixa.Largura = comprimento;
                        caixa.Altura = altura;
                        caixa.Comprimento = largura;
                        melhorNota = nota;
                        indiceLivre = indice;
                    }
                }

                // Comprimento x Largura x Altura (girada na horizontal e tombada)
                if (comprimento <= livre.Largura &&
                    largura <= livre.Altura &&
                    altura <= livre.Comprimento &&
                    caixa.PodeTombar)
                {
                    var nota = Pontuar(caixa, livre, criterio);
                    if (nota < melhorNota)
                    {
                        caixa.Alocado = true;
                        caixa.X = livre.X;
                        caixa.Y = livre.Y;
                        caixa.Z = livre.Z;
                        caixa.Largura = comprimento;
                        caixa.Altura = largura;
                        caixa.Comprimento = altura;
                        melhorNota = nota;
                        indiceLivre = indice;
                    }
                }

                // Altura x Largura x Comprimento (tombada)
                if (altura <= livre.Largura &&
                    largura <= livre.Altura &&
                    comprimento <= livre.Comprimento &&
                    caixa.PodeTombar)
                {
                    var nota = Pontuar(caixa, livre, criterio);
                    if (nota < melhorNota)
                    {
                        caixa.Alocado = true;
                        caixa.X = livre.X;
                        caixa.Y = livre.Y;
                        caixa.Z = livre.Z;
                        caixa.Largura = altura;
                        caixa.Altura = largura;
                        caixa.Comprimento = comprimento;
                        melhorNota = nota;
                        indiceLivre = indice;
                    }
                }

                // Altura x Comprimento x Largura (girada na horizontal e tombada)
                if (altura <= livre.Largura &&
                    comprimento <= livre.Altura &&
                    largura <= livre.Comprimento &&
                    caixa.PodeTombar)
                {
                    var nota = Pontuar(caixa, livre, criterio);
                    if (nota < melhorNota)
                    {
                        caixa.Alocado = true;
                        caixa.X = livre.X;
                        caixa.Y = livre.Y;
                        caixa.Z = livre.Z;
                        caixa.Largura = altura;
                        caixa.Altura = comprimento;
                        caixa.Comprimento = largura;
                        melhorNota = nota;
                        indiceLivre = indice;
                    }
                }
            }
        }

        // Quanto menor a nota, melhor.
        private static decimal Pontuar(Cuboide caixa, Cuboide livre, CriterioEspacoLivre criterio)
        {
            switch (criterio)
            {
                case CriterioEspacoLivre.MenorAltura:
                    return livre.Y + caixa.Altura;
                default:
                    throw new NotSupportedException($"critério de espaço livre não suportado: {criterio}");
            }
        }

        private void Dividir(Cuboide livre, Cuboide ocupada, CriterioDivisao criterio)
        {
            // Medidas da sobra no piso.
            var sobraLargura = livre.Largura - ocupada.Largura;
            var sobraComprimento = livre.Comprimento - ocupada.Comprimento;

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

            DividirNoEixo(livre, ocupada, corteHorizontal);
        }

        private void DividirNoEixo(Cuboide livre, Cuboide ocupada, bool corteHorizontal)
        {
            var atras = new Cuboide();
            atras.X = livre.X;
            atras.Y = livre.Y;
            atras.Z = livre.Z + ocupada.Comprimento;
            atras.Comprimento = livre.Comprimento - ocupada.Comprimento;
            atras.Altura = ocupada.Altura;

            var aoLado = new Cuboide();
            aoLado.X = livre.X + ocupada.Largura;
            aoLado.Y = livre.Y;
            aoLado.Z = livre.Z;
            aoLado.Largura = livre.Largura - ocupada.Largura;
            aoLado.Altura = ocupada.Altura;

            var acima = new Cuboide();
            acima.X = livre.X;
            acima.Y = livre.Y + ocupada.Altura;
            acima.Z = livre.Z;
            acima.Altura = livre.Altura - ocupada.Altura;
            acima.Largura = livre.Largura;
            acima.Comprimento = livre.Comprimento;

            if (corteHorizontal)
            {
                atras.Largura = livre.Largura;
                aoLado.Comprimento = ocupada.Comprimento;
            }
            else // Corte vertical
            {
                atras.Largura = ocupada.Largura;
                aoLado.Comprimento = livre.Comprimento;
            }

            // Só guarda os que têm volume.
            if (atras.Largura > 0 && atras.Altura > 0 && atras.Comprimento > 0)
                AdicionarLivre(atras);
            if (aoLado.Largura > 0 && aoLado.Altura > 0 && aoLado.Comprimento > 0)
                AdicionarLivre(aoLado);
            if (acima.Largura > 0 && acima.Altura > 0 && acima.Comprimento > 0)
                AdicionarLivre(acima);
        }

        private void AdicionarLivre(Cuboide livre)
        {
            if (livre.X < 0 || livre.Y < 0 || livre.Z < 0)
            {
                throw new ArithmeticException(
                    $"falha ao adicionar espaço livre: posição negativa, algoritmo: {this}, espaço: {livre}");
            }
            if (livre.X + livre.Largura > _parametros.Largura ||
                livre.Y + livre.Altura > _parametros.Altura ||
                livre.Z + livre.Comprimento > _parametros.Comprimento)
            {
                throw new ArithmeticException(
                    $"falha ao adicionar espaço livre: fora do compartimento, algoritmo: {this}, espaço: {livre}");
            }
            _livres.Add(livre);
        }

        public override string ToString()
        {
            return $"Guilhotina({_criterioEspaco}, {_criterioDivisao})";
        }
    }
}
