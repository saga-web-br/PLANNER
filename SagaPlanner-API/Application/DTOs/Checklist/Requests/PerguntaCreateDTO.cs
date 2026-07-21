using System.ComponentModel.DataAnnotations;

namespace SagaPlanner_API.Application.DTOs.Checklist.Requests
{
    public class PerguntaCreateDTO
    {
        [Required]
        public int IdcGrpChkLst { get; set; }
        [Required, Range(1, int.MaxValue)]
        public int NroItmChkLst { get; set; }
        [Required, StringLength(300)]
        public string TxtPerChkLst { get; set; } = string.Empty;
        [Range(0, 1)]
        public int BolPerObr { get; set; } = 0;
    }
}
