using System.ComponentModel.DataAnnotations;

namespace SagaPlanner_API.Application.DTOs.Checklist.Requests
{
    public class GrupoCreateDTO
    {
        [Required]
        public int IdcChkLst { get; set; }
        [Required, Range(1, int.MaxValue)]
        public int NroItmGrp { get; set; }
        [Required, StringLength(120)]
        public string NomGrpChkLst { get; set; } = string.Empty;
        [Range(0, int.MaxValue)]
        public int ValPesoGrp { get; set; } = 0;
    }
}
