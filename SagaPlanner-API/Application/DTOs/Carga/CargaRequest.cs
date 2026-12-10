using System.ComponentModel.DataAnnotations;

namespace SagaPlanner_API.Application.DTOs.Carga
{
    // No JSON, cada propriedade usa o próprio nome em camelCase (padrão da API): PesoMaximo -> pesoMaximo.
    public class CargaRequest
    {
        // Cada item da lista é um caminhão físico. São preenchidos na ordem enviada.
        [Required(ErrorMessage = "Informe a lista de caminhões em 'caminhoes'.")]
        public List<CaminhaoCarga> Caminhoes { get; set; } = new();

        [Required(ErrorMessage = "Informe a lista de caixas em 'caixas'.")]
        public List<CaixaCarga> Caixas { get; set; } = new();
    }

    public class CaminhaoCarga
    {
        [Required(ErrorMessage = "Informe o 'id' de cada caminhão.")]
        public string Id { get; set; } = string.Empty;

        public decimal Largura { get; set; }        // cm, interna
        public decimal Altura { get; set; }         // cm, interna
        public decimal Comprimento { get; set; }    // cm, interno
        public decimal PesoMaximo { get; set; }     // kg
    }

    public class CaixaCarga
    {
        [Required(ErrorMessage = "Informe o 'id' de cada caixa.")]
        public string Id { get; set; } = string.Empty;

        public decimal Largura { get; set; }        // cm
        public decimal Altura { get; set; }         // cm
        public decimal Comprimento { get; set; }    // cm
        public decimal Peso { get; set; }           // kg, de uma unidade
        public int Quantidade { get; set; }
        public bool PodeTombar { get; set; }        // false = a altura fica sempre em pé
    }
}
