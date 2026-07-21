using System.ComponentModel.DataAnnotations.Schema;

namespace SagaPlanner_API.Application.DTOs.Local
{
    public class TipoLocalResponseDTO
    {
        public long IdcTipoLocal { get; set; }
        public string NomeTipoLocal { get; set; }
        public LocaisTipoOperacaoEnum IdcTipoOperacao { get; set; }
    }
}
