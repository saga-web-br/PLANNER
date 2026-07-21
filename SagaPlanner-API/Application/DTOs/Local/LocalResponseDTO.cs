using System.ComponentModel.DataAnnotations.Schema;

namespace SagaPlanner_API.Application.DTOs.Local
{   
    public class LocalResponseDTO
    {
        public long IdcLocal { get; set; }
        public long IdcSite { get; set; }
        public long IdcTipoLocal { get; set; }
        public int TipoOperacao { get; set; }
        public string CodigoLocal { get; set; }
        public string NomeLocal { get; set; }
        public string? Latitude { get; set; }
        public string? Longitude { get; set; }
        public int QuantidadeMaxVeiculo { get; set; }
        public int NroSequenciaEntrada { get; set; }
        public string TipoLocal { get; set; }
        public int QuantidadeAtualVeiculo { get; set; }
        public bool Ocupado { get; set; }
    }
}
