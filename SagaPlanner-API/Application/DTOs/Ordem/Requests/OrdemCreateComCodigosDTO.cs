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

        // Endereço de entrega/coleta. Ausente (null) mantém o gravado.
        // IdcCidade é o IDCCID do SAG_CADCID do Planner. Sem ele, a cidade é procurada por NomeCidade + UF + Pais
        // (nome ou sigla); não encontrada, a ordem grava sem cidade.
        public int? IdcCidade { get; set; }

        [StringLength(125, ErrorMessage = "Cidade: máximo de 125 caracteres.")]
        public string? NomeCidade { get; set; }

        [StringLength(80, ErrorMessage = "UF: máximo de 80 caracteres.")]
        public string? UF { get; set; }

        [StringLength(80, ErrorMessage = "País: máximo de 80 caracteres.")]
        public string? Pais { get; set; }

        [StringLength(150, ErrorMessage = "Endereço: máximo de 150 caracteres.")]
        public string? Endereco { get; set; }

        [StringLength(20, ErrorMessage = "Número/complemento: máximo de 20 caracteres.")]
        public string? NumeroComplemento { get; set; }

        [StringLength(80, ErrorMessage = "Bairro: máximo de 80 caracteres.")]
        public string? Bairro { get; set; }

        [StringLength(20, ErrorMessage = "CEP: máximo de 20 caracteres.")]
        public string? CEP { get; set; }

        [StringLength(100, ErrorMessage = "Latitude: máximo de 100 caracteres.")]
        public string? Latitude { get; set; }

        [StringLength(100, ErrorMessage = "Longitude: máximo de 100 caracteres.")]
        public string? Longitude { get; set; }

        // Mercadorias da ordem (SAG_MOVAGDORDSKU). Ausente (null) mantém as gravadas; lista, mesmo vazia, substitui todas.
        public List<OrdemSkuCodigoDTO>? ListaSKUs { get; set; }
    }

    // Uma linha por mercadoria: caixas fechadas (QtdEmbalagemCaixa unidades em cada) e a sobra em unidades.
    // Dimensões e peso de 1 caixa (campos *Caixa) e de 1 unidade (campos *Unidade); os de caixa vêm mesmo sem caixa fechada (QtdEsqCaixa = 0).
    public class OrdemSkuCodigoDTO
    {
        [Required(ErrorMessage = "Código da mercadoria é obrigatório.")]
        [StringLength(40, ErrorMessage = "Código da mercadoria: máximo de 40 caracteres.")]
        public string Codmer { get; set; } = null!;

        [Required(ErrorMessage = "Descrição da mercadoria é obrigatória.")]
        [StringLength(150, ErrorMessage = "Descrição da mercadoria: máximo de 150 caracteres.")]
        public string DescricaoMercadoria { get; set; } = null!;

        [Range(0, int.MaxValue, ErrorMessage = "Unidades por caixa não pode ser negativo.")]
        public int QtdEmbalagemCaixa { get; set; }

        [Range(0, double.MaxValue, ErrorMessage = "Quantidade de caixas não pode ser negativa.")]
        public decimal QtdEsqCaixa { get; set; }

        public decimal LarguraCaixa { get; set; }

        public decimal AlturaCaixa { get; set; }

        public decimal ProfundidadeCaixa { get; set; }

        public decimal PesoCaixa { get; set; }

        [Range(0, double.MaxValue, ErrorMessage = "Quantidade de unidades não pode ser negativa.")]
        public decimal QtdEsqUnidade { get; set; }

        public decimal LarguraUnidade { get; set; }

        public decimal AlturaUnidade { get; set; }

        public decimal ProfundidadeUnidade { get; set; }

        public decimal PesoUnidade { get; set; }

        // QTDESQPAD do SKU padrão (caixa) no WMS (WMS_CADSKU)
        [Range(0, double.MaxValue, ErrorMessage = "Quantidade padrão da caixa não pode ser negativa.")]
        public decimal QtdEsqPadraoCaixa { get; set; }
    }
}
