using SagaPlanner_API.Application.DTOs.Carga;
using SagaPlanner_API.Domain.Exceptions;
using SagaPlanner_API.Infrastructure.Cubagem;

namespace SagaPlanner_API.Application.Services
{
    public class CargaService
    {
        private const int MaximoCaminhoes = 50;
        private const int MaximoCaixas = 5000;
        private const decimal MaximaMedida = 100_000m;
        private const int Embaralhamentos = 5;
        // Semente fixa: a mesma requisição devolve sempre a mesma disposição.
        private const int Semente = 12345;

        private static readonly Func<ParametrosCompartimento, IAlgoritmoCubagem>[] Algoritmos =
        {
            p => new AlgoritmoPrateleira(p, CriterioRetanguloLivre.MelhorArea,
                CriterioDivisao.MaiorSobra, CriterioPrateleira.PrimeiraQueCouber),
            p => new AlgoritmoPrateleira(p, CriterioRetanguloLivre.MelhorArea,
                CriterioDivisao.MaiorSobra, CriterioPrateleira.UltimaAberta),
            p => new AlgoritmoGuilhotina(p, CriterioEspacoLivre.MenorAltura,
                CriterioDivisao.MaiorSobra),
            p => new AlgoritmoGuilhotina(p, CriterioEspacoLivre.MenorAltura,
                CriterioDivisao.MenorSobra)
        };

        // Uma caixa física (cada unidade da quantidade pedida).
        private sealed record Unidade(int Item, CaixaCarga Caixa);

        public CargaResponse Calcular(CargaRequest request, CancellationToken cancellationToken = default)
        {
            Validar(request);

            var pendentes = request.Caixas
                .SelectMany((caixa, item) => Enumerable.Repeat(new Unidade(item, caixa), caixa.Quantidade))
                .ToList();
            var resposta = new CargaResponse();

            foreach (var caminhao in request.Caminhoes)
            {
                var candidatas = pendentes.Where(u => Cabe(u.Caixa, caminhao)).ToList();
                var alocadas = MelhorDisposicao(caminhao, candidatas, cancellationToken);

                AplicarGravidade(alocadas);
                resposta.Caminhoes.Add(MontarCaminhao(caminhao, alocadas));

                // Remove de pendentes a quantidade alocada de cada item.
                var alocadasPorItem = alocadas
                    .GroupBy(c => ((Unidade)c.Referencia).Item)
                    .ToDictionary(g => g.Key, g => g.Count());
                pendentes = pendentes
                    .GroupBy(u => u.Item)
                    .SelectMany(g => g.Skip(alocadasPorItem.GetValueOrDefault(g.Key)))
                    .ToList();
            }

            resposta.NaoAlocadas = pendentes
                .GroupBy(u => u.Item)
                .Select(g => new CaixaNaoAlocada
                {
                    Id = g.First().Caixa.Id,
                    Quantidade = g.Count(),
                    Motivo = request.Caminhoes.Any(b => Cabe(g.First().Caixa, b))
                        ? "Sem espaço ou peso disponível nos caminhões enviados."
                        : "Não cabe em nenhum caminhão (dimensões ou peso)."
                })
                .ToList();

            return resposta;
        }

        // Testa cada algoritmo com várias ordens de entrada e fica com a que ocupa mais volume.
        private static List<Cuboide> MelhorDisposicao(
            CaminhaoCarga caminhao, List<Unidade> unidades, CancellationToken cancellationToken)
        {
            var melhor = new List<Cuboide>();
            if (unidades.Count == 0)
                return melhor;

            var parametro = new ParametrosCompartimento(
                caminhao.Largura, caminhao.Altura, caminhao.Comprimento, caminhao.PesoMaximo);
            var ordens = GerarOrdens(unidades);
            decimal melhorVolume = 0;

            foreach (var criarAlgoritmo in Algoritmos)
            {
                foreach (var ordem in ordens)
                {
                    cancellationToken.ThrowIfCancellationRequested();

                    var alocadas = Empacotar(criarAlgoritmo(parametro), ordem);
                    var volume = alocadas.Sum(Volume);
                    if (volume > melhorVolume)
                    {
                        melhor = alocadas;
                        melhorVolume = volume;
                    }
                    if (melhor.Count == unidades.Count)
                        return melhor; // Coube tudo, não há o que melhorar.
                }
            }

            return melhor;
        }

        private static List<Cuboide> Empacotar(IAlgoritmoCubagem algoritmo, List<Unidade> ordem)
        {
            var alocadas = new List<Cuboide>();
            // O espaço livre só diminui: se um item não entrou, as outras unidades dele também não entram.
            var itensSemEspaco = new HashSet<int>();

            foreach (var unidade in ordem)
            {
                if (itensSemEspaco.Contains(unidade.Item))
                    continue;

                var caixa = unidade.Caixa;
                var cuboide = new Cuboide(caixa.Largura, caixa.Altura, caixa.Comprimento)
                {
                    Peso = caixa.Peso,
                    PodeTombar = caixa.PodeTombar,
                    Referencia = unidade
                };
                algoritmo.Inserir(new[] { cuboide });

                if (cuboide.Alocado)
                    alocadas.Add(cuboide);
                else
                    itensSemEspaco.Add(unidade.Item);
            }

            return alocadas;
        }

        private static List<List<Unidade>> GerarOrdens(List<Unidade> unidades)
        {
            var sorteio = new Random(Semente);
            var ordens = new List<List<Unidade>>
            {
                unidades,
                unidades.OrderByDescending(u => Math.Max(u.Caixa.Largura, Math.Max(u.Caixa.Altura, u.Caixa.Comprimento))).ToList(),
                unidades.OrderByDescending(u => u.Caixa.Largura * u.Caixa.Altura * u.Caixa.Comprimento).ToList()
            };
            for (var i = 0; i < Embaralhamentos; i++)
                ordens.Add(unidades.OrderBy(_ => sorteio.Next()).ToList());

            return ordens;
        }

        // Os algoritmos podem deixar caixas no ar. Desce cada uma até o piso ou até o topo da caixa abaixo.
        // Não garante que a base fique 100% apoiada.
        private static void AplicarGravidade(List<Cuboide> caixas)
        {
            var assentadas = new List<Cuboide>(caixas.Count);
            foreach (var caixa in caixas.OrderBy(c => c.Y).ToList())
            {
                decimal apoio = 0;
                foreach (var outra in assentadas)
                {
                    if (caixa.X < outra.X + outra.Largura && outra.X < caixa.X + caixa.Largura &&
                        caixa.Z < outra.Z + outra.Comprimento && outra.Z < caixa.Z + caixa.Comprimento)
                    {
                        apoio = Math.Max(apoio, outra.Y + outra.Altura);
                    }
                }
                caixa.Y = apoio;
                assentadas.Add(caixa);
            }
        }

        private static CaminhaoCarregado MontarCaminhao(CaminhaoCarga caminhao, List<Cuboide> alocadas)
        {
            var peso = alocadas.Sum(c => c.Peso);
            var volumeCaminhao = caminhao.Largura * caminhao.Altura * caminhao.Comprimento;

            return new CaminhaoCarregado
            {
                Id = caminhao.Id,
                Largura = caminhao.Largura,
                Altura = caminhao.Altura,
                Comprimento = caminhao.Comprimento,
                PesoMaximo = caminhao.PesoMaximo,
                PesoCarregado = peso,
                PercentualVolume = Math.Round(alocadas.Sum(Volume) / volumeCaminhao * 100, 2),
                PercentualPeso = Math.Round(peso / caminhao.PesoMaximo * 100, 2),
                // De baixo para cima, para o front poder animar o carregamento na ordem da lista.
                Caixas = alocadas
                    .OrderBy(c => c.Y).ThenBy(c => c.Z).ThenBy(c => c.X)
                    .Select(c => new CaixaAlocada
                    {
                        Id = ((Unidade)c.Referencia).Caixa.Id,
                        X = c.X,
                        Y = c.Y,
                        Z = c.Z,
                        Largura = c.Largura,
                        Altura = c.Altura,
                        Comprimento = c.Comprimento,
                        Peso = c.Peso
                    })
                    .ToList()
            };
        }

        private static decimal Volume(Cuboide c) => c.Largura * c.Altura * c.Comprimento;

        private static bool Cabe(CaixaCarga caixa, CaminhaoCarga caminhao)
        {
            if (caixa.Peso > caminhao.PesoMaximo)
                return false;

            if (caixa.PodeTombar)
            {
                var medidas = new[] { caixa.Largura, caixa.Altura, caixa.Comprimento }.Order();
                var limites = new[] { caminhao.Largura, caminhao.Altura, caminhao.Comprimento }.Order();
                return medidas.Zip(limites).All(par => par.First <= par.Second);
            }

            // Sem tombar: a altura é fixa e só dá para girar a base.
            return caixa.Altura <= caminhao.Altura &&
                   ((caixa.Largura <= caminhao.Largura && caixa.Comprimento <= caminhao.Comprimento) ||
                    (caixa.Comprimento <= caminhao.Largura && caixa.Largura <= caminhao.Comprimento));
        }

        private static void Validar(CargaRequest request)
        {
            if (request.Caminhoes.Count == 0)
                throw new BadRequestException("Informe ao menos um caminhão em 'caminhoes'.");
            if (request.Caminhoes.Count > MaximoCaminhoes)
                throw new BadRequestException($"Máximo de {MaximoCaminhoes} caminhões por cálculo.");
            if (request.Caixas.Count == 0)
                throw new BadRequestException("Informe ao menos uma caixa em 'caixas'.");

            foreach (var caminhao in request.Caminhoes)
            {
                if (caminhao is null)
                    throw new BadRequestException("Há um caminhão nulo em 'caminhoes'.");
                if (!MedidaValida(caminhao.Largura) || !MedidaValida(caminhao.Altura) ||
                    !MedidaValida(caminhao.Comprimento) || !MedidaValida(caminhao.PesoMaximo))
                {
                    throw new BadRequestException(
                        $"Caminhão '{caminhao.Id}': largura, altura, comprimento e pesoMaximo devem ser maiores que zero e até {MaximaMedida}.");
                }
            }

            long total = 0;
            foreach (var caixa in request.Caixas)
            {
                if (caixa is null)
                    throw new BadRequestException("Há uma caixa nula em 'caixas'.");
                if (!MedidaValida(caixa.Largura) || !MedidaValida(caixa.Altura) || !MedidaValida(caixa.Comprimento))
                    throw new BadRequestException(
                        $"Caixa '{caixa.Id}': largura, altura e comprimento devem ser maiores que zero e até {MaximaMedida}.");
                if (caixa.Peso < 0 || caixa.Peso > MaximaMedida)
                    throw new BadRequestException($"Caixa '{caixa.Id}': peso deve estar entre 0 e {MaximaMedida}.");
                if (caixa.Quantidade < 1)
                    throw new BadRequestException($"Caixa '{caixa.Id}': quantidade deve ser pelo menos 1.");

                total += caixa.Quantidade;
            }

            if (total > MaximoCaixas)
                throw new BadRequestException($"Máximo de {MaximoCaixas} caixas por cálculo.");
        }

        private static bool MedidaValida(decimal valor) => valor > 0 && valor <= MaximaMedida;
    }
}
