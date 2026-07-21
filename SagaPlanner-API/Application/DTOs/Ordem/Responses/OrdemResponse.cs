using Microsoft.EntityFrameworkCore.Metadata.Conventions;

namespace SagaPlanner_API.Application.DTOs.Ordem.Responses
{
    public class OrdemResponseDTO
    {
        public long IdcOrdem { get; set; }
        public long IdcSite { get; set; }
        public long IdcLoteWMS { get; set; }
        public required string Numero { get; set; }
        public DateTime Data { get; set; }
        public long? IdcProprietario { get; set; }
        public long? IdcTransportadora { get; set; }
        public required string NomeTransportadora { get; set; }
        public decimal Peso { get; set; }
        public int NumeroVolume { get; set; }
        public decimal Valor { get; set; }
        public string? Observacao { get; set; }
        public int TipoOperacao { get; set; }
        public required string TipoOperacaoNome { get; set; }
        public long? IdcLocalPrevisto { get; set; }
        public string? NumeroAgrupamento { get; set; }
        //public string? ListaCEP { get; set; }
        public int? IdcRota { get; set; }
        public string? NomeRota { get; set; }
        public int Status { get; set; }
        public long? IdcAgendamento { get; set; }
        public long QuantidadeSKU { get; set; }
        public int? IdcFluxoOperacao { get; set; }
        //public string? NomeFluxoOperacao { get; set; }
    }

    public class OrdemResponseSagaDesktop
    {
        public string CodigoSite { get; set; }
        public string CodigoTipoOperacao { get; set; }
        public string CodigoLoteWms { get; set; }
        public string NumeroOrdem { get; set; }
        public DateTime DataOrdem { get; set; }
        public string CodigoProprietario { get; set; }
        public string CodigoTransportadora { get; set; }
        public string Observacao { get; set; }
        public decimal? PesoCarga { get; set; }
        public int? NumeroVolumeCarga { get; set; }
        public decimal? ValorCarga { get; set; }
        public int? NumeroAgrupamento { get; set; }
        public string CodigoLocalPrevisto { get; set; }
        public int? QuantidadeOrdemCarga { get; set; }
        public string CodigoRota { get; set; }
        public string ListaCep { get; set; }
    }
}
