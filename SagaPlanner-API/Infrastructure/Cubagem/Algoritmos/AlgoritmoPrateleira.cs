namespace SagaPlanner_API.Infrastructure.Cubagem
{
    // Monta camadas horizontais (prateleiras) e organiza o piso de cada uma com a guilhotina 2D.
    public class AlgoritmoPrateleira : IAlgoritmoCubagem
    {
        private readonly ParametrosCompartimento _parametros;
        private readonly CriterioRetanguloLivre _criterioRetangulo;
        private readonly CriterioDivisao _criterioDivisao;
        private readonly CriterioPrateleira _criterioPrateleira;
        // Coordenada Y onde começa a prateleira mais alta.
        private decimal _yAtual;
        private readonly IList<Prateleira> _prateleiras;
        private readonly IList<Cuboide> _alocadas;

        public AlgoritmoPrateleira(
            ParametrosCompartimento parametros,
            CriterioRetanguloLivre criterioRetangulo,
            CriterioDivisao criterioDivisao,
            CriterioPrateleira criterioPrateleira)
        {
            _parametros = parametros;
            _criterioRetangulo = criterioRetangulo;
            _criterioDivisao = criterioDivisao;
            _criterioPrateleira = criterioPrateleira;
            _yAtual = 0;
            _prateleiras = new List<Prateleira>();
            _alocadas = new List<Cuboide>();
            AbrirPrateleira(0);
        }

        public void Inserir(IEnumerable<Cuboide> caixas)
        {
            foreach (var caixa in caixas)
            {
                Inserir(caixa, _criterioPrateleira);
            }
        }

        private void Inserir(Cuboide caixa, CriterioPrateleira criterio)
        {
            // Passaria do peso máximo?
            if (caixa.Peso + _alocadas.Sum(x => x.Peso) > _parametros.PesoMaximo)
                return;

            switch (criterio)
            {
                case CriterioPrateleira.UltimaAberta:
                    ColocarNaPrateleira(_prateleiras.Last(), caixa);
                    if (caixa.Alocado)
                    {
                        Registrar(_prateleiras.Last(), caixa);
                        return;
                    }
                    break;

                case CriterioPrateleira.PrimeiraQueCouber:
                    foreach (var prateleira in _prateleiras)
                    {
                        ColocarNaPrateleira(prateleira, caixa);
                        if (caixa.Alocado)
                        {
                            Registrar(prateleira, caixa);
                            return;
                        }
                    }
                    break;

                default:
                    throw new NotSupportedException($"critério de prateleira não suportado: {criterio}");
            }

            // Não coube em nenhuma prateleira: tenta abrir uma nova.

            // Ordena as medidas.
            var medidas = new List<decimal>() { caixa.Largura, caixa.Altura, caixa.Comprimento };
            medidas.Sort();
            var maior = medidas[2];
            var media = medidas[1];
            var menor = medidas[0];

            var orientacoes = new[]
            {
                new { largura = media, altura = maior, comprimento = menor },
                new { largura = maior, altura = media, comprimento = menor },
                new { largura = media, altura = menor, comprimento = maior }
            };
            foreach (var orientacao in orientacoes)
            {
                if (caixa.PodeTombar || caixa.Altura == orientacao.altura)
                {
                    caixa.Largura = orientacao.largura;
                    caixa.Altura = orientacao.altura;
                    caixa.Comprimento = orientacao.comprimento;
                    if (PodeAbrirPrateleira(caixa.Altura))
                    {
                        AbrirPrateleira(caixa.Altura);
                        ColocarNaPrateleira(_prateleiras.Last(), caixa);
                        if (caixa.Alocado)
                        {
                            Registrar(_prateleiras.Last(), caixa);
                            return;
                        }
                    }
                }
            }

            // A caixa não coube.
        }

        private void ColocarNaPrateleira(Prateleira prateleira, Cuboide caixa)
        {
            var largura = caixa.Largura;
            var altura = caixa.Altura;
            var comprimento = caixa.Comprimento;

            // Ordena as medidas.
            var medidas = new List<decimal>() { largura, altura, comprimento };
            medidas.Sort();
            var maior = medidas[2];
            var media = medidas[1];
            var menor = medidas[0];

            // Tenta com o maior lado em pé.
            if (maior <= prateleira.Altura &&
                (caixa.PodeTombar || maior == caixa.Altura))
            {
                var base_ = new Retangulo(media, menor, 0, 0);
                var indiceLivre = 0;
                prateleira.Piso.Localizar(base_, _criterioRetangulo, out indiceLivre);
                if (base_.Alocado)
                {
                    prateleira.Piso.Ocupar(base_, _criterioDivisao, indiceLivre);
                    caixa.Alocado = true;
                    caixa.Largura = base_.Largura;
                    caixa.Altura = maior;
                    caixa.Comprimento = base_.Comprimento;
                    caixa.X = base_.X;
                    caixa.Z = base_.Z;
                    return;
                }
            }

            // Tenta com o lado do meio em pé.
            if (media <= prateleira.Altura &&
                (caixa.PodeTombar || media == caixa.Altura))
            {
                var base_ = new Retangulo(menor, maior, 0, 0);
                var indiceLivre = 0;
                prateleira.Piso.Localizar(base_, _criterioRetangulo, out indiceLivre);
                if (base_.Alocado)
                {
                    prateleira.Piso.Ocupar(base_, _criterioDivisao, indiceLivre);
                    caixa.Alocado = true;
                    caixa.Largura = base_.Largura;
                    caixa.Altura = media;
                    caixa.Comprimento = base_.Comprimento;
                    caixa.X = base_.X;
                    caixa.Z = base_.Z;
                    return;
                }
            }

            // Tenta com o menor lado em pé.
            if (menor <= prateleira.Altura &&
                (caixa.PodeTombar || menor == caixa.Altura))
            {
                var base_ = new Retangulo(media, maior, 0, 0);
                var indiceLivre = 0;
                prateleira.Piso.Localizar(base_, _criterioRetangulo, out indiceLivre);
                if (base_.Alocado)
                {
                    prateleira.Piso.Ocupar(base_, _criterioDivisao, indiceLivre);
                    caixa.Alocado = true;
                    caixa.Largura = base_.Largura;
                    caixa.Altura = menor;
                    caixa.Comprimento = base_.Comprimento;
                    caixa.X = base_.X;
                    caixa.Z = base_.Z;
                    return;
                }
            }

            // Não foi possível colocar nesta prateleira.
        }

        private void Registrar(Prateleira prateleira, Cuboide caixa)
        {
            if (prateleira.Altura < caixa.Altura)
                throw new ArithmeticException("altura da prateleira menor que a altura da caixa");
            caixa.Y = prateleira.InicioY;
            _alocadas.Add(caixa);
        }

        private bool PodeAbrirPrateleira(decimal altura)
        {
            var ultima = _prateleiras.Last();
            return ultima.InicioY + ultima.Altura + altura <= _parametros.Altura;
        }

        private void AbrirPrateleira(decimal altura)
        {
            var ultima = _prateleiras.LastOrDefault();
            if (ultima != null)
                _yAtual += ultima.Altura;
            var prateleira = new Prateleira(_yAtual, altura, _parametros.Largura, _parametros.Comprimento);
            if (ultima != null && ultima.InicioY + ultima.Altura > prateleira.InicioY)
                throw new ArithmeticException($"prateleiras se sobrepõem: {ultima}, {prateleira}");
            _prateleiras.Add(prateleira);
        }

        public override string ToString()
        {
            return $"Prateleira({_criterioRetangulo}, {_criterioDivisao}, {_criterioPrateleira})";
        }
    }
}
