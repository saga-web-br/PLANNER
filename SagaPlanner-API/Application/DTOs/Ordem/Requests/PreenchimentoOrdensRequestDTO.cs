using System.ComponentModel.DataAnnotations;
using SagaPlanner_API.Application.DTOs.Ordem.Shared;

namespace SagaPlanner_API.Application.DTOs.Ordem.Requests
{
    /// <summary>
    /// Preenchimento automático de um veículo: marca, entre as ordens que passam pelo filtro,
    /// as que ainda cabem nos limites, na ordem definida pela prioridade.
    /// </summary>
    public class PreenchimentoOrdensRequestDTO
    {
        [Required(ErrorMessage = "IdcSite é obrigatório.")]
        public long IdcSite { get; set; }

        /// <summary>Mesmos filtros da listagem. Paginação é ignorada; status é sempre Pendente.</summary>
        [Required(ErrorMessage = "Filtro é obrigatório.")]
        public FiltroOrdemDTO Filtro { get; set; } = new();

        /// <summary>Ordem de tentativa: "antigas", "peso", "valor" ou "tabela" (usa a ordenação do filtro).</summary>
        [Required(ErrorMessage = "Prioridade é obrigatória.")]
        public string Prioridade { get; set; } = PrioridadePreenchimento.Antigas;

        [Required(ErrorMessage = "Limites do veículo são obrigatórios.")]
        public LimitesVeiculoDTO Limites { get; set; } = new();

        /// <summary>Ordens já marcadas: entram na soma e não são devolvidas de novo.</summary>
        public List<long> IdcOrdensSelecionadas { get; set; } = new();
    }

    /// <summary>Limites do modelo do veículo (ModeloVeiculo).</summary>
    public class LimitesVeiculoDTO
    {
        public decimal PesoMax { get; set; }
        public int VolumeMax { get; set; }
        public int OrdemMax { get; set; }
        public decimal ValorMax { get; set; }
    }

    public static class PrioridadePreenchimento
    {
        public const string Antigas = "antigas";
        public const string Peso = "peso";
        public const string Valor = "valor";
        public const string Tabela = "tabela";
    }
}
