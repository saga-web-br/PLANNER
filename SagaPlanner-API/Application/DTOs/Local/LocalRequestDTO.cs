using System.ComponentModel.DataAnnotations;

namespace SagaPlanner_API.Application.DTOs.Local
{
    public class LocalRequestDTO
    {
        public long IdcSite { get; set; }
        public int IdcTipoLocal { get; set; }
        public string CodigoLocal { get; set; }
        public string NomeLocal { get; set; }
        public string? Latitude { get; set; }
        public string? Longitude { get; set; }
        public int QuantidadeMaxVeiculo { get; set; }
        public int NroSequenciaEntrada { get; set; }
    }
}
