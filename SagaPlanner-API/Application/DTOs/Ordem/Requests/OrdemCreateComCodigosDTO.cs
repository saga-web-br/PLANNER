using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SagaPlanner_API.Application.DTOs.Ordem.Requests
{
    public class OrdemRequestCodigoDTO
    {
        // Sem o modificador 'required' de propósito: com ele, o campo ausente falha na leitura do JSON
        // e o cliente recebe uma mensagem interna em inglês no lugar destas.
        // Os tamanhos máximos são os das colunas de SAG_MOVORDCRG.
        [Required(ErrorMessage = "Código do site é obrigatório.")]
        public string CodigoSite { get; set; } = null!;

        // codigo lote
        public string? CodigoLote { get; set; }

        //[Required(ErrorMessage = "Data do Agendamento é obrigatória.")]
        public DateTime? Data { get; set; }

        [Required(ErrorMessage = "Número da ordem é obrigatório.")]
        [StringLength(40, ErrorMessage = "Número da ordem: máximo de 40 caracteres.")]
        public string Numero { get; set; } = null!;

        public string? CodigoProprietario { get; set; }

        [Required(ErrorMessage = "Código da transportadora é obrigatório.")]
        public string CodigoTransportadora { get; set; } = null!;

        [StringLength(200, ErrorMessage = "Observação: máximo de 200 caracteres.")]
        public string? Observação { get; set; }

        public decimal? Peso { get; set; }

        public int? NumeroVolume { get; set; }

        public decimal? Valor { get; set; }

        // Obrigatório só para ordem nova; na atualização, ausente mantém o atual.
        [Range(1, 2, ErrorMessage = "Tipo de operação deve ser 1 (carga) ou 2 (descarga).")]
        public int? TipoOperacao { get; set; }

        public string? CodigoLocalPrevisto { get; set; }

        [StringLength(40, ErrorMessage = "Número de agrupamento: máximo de 40 caracteres.")]
        public string? NumeroAgrupamento { get; set; }

        [StringLength(400, ErrorMessage = "Lista de CEPs: máximo de 400 caracteres.")]
        public string? ListaCEP { get; set; }

        public int? IdcRota { get; set; }

        // Mercadorias da ordem (SAG_MOVAGDORDSKU). Ausente (null) mantém as gravadas; lista, mesmo vazia, substitui todas.
        public List<OrdemSkuCodigoDTO>? ListaSKUs { get; set; }
    }

    // Uma linha por mercadoria e embalagem, como o WMS manda: caixas fechadas (QtdEmbalagem = padrão)
    // e a sobra em unidades (QtdEmbalagem = 1). Dimensões e peso de uma embalagem da linha.
    public class OrdemSkuCodigoDTO
    {
        [Required(ErrorMessage = "Código da mercadoria é obrigatório.")]
        [StringLength(40, ErrorMessage = "Código da mercadoria: máximo de 40 caracteres.")]
        public string Codmer { get; set; } = null!;

        [Required(ErrorMessage = "Descrição da mercadoria é obrigatória.")]
        [StringLength(150, ErrorMessage = "Descrição da mercadoria: máximo de 150 caracteres.")]
        public string DescricaoMercadoria { get; set; } = null!;

        public int QtdEmbalagemPadrao { get; set; }

        public int QtdEmbalagem { get; set; }

        [Range(0, double.MaxValue, ErrorMessage = "Quantidade da mercadoria não pode ser negativa.")]
        public decimal QtdEsq { get; set; }

        public decimal Largura { get; set; }

        public decimal Altura { get; set; }

        public decimal Profundidade { get; set; }

        public decimal Peso { get; set; }
    }
}
