using System.ComponentModel.DataAnnotations;

namespace SagaPlanner_API.Application.DTOs.Checklist.Requests
{
    public class ChecklistCreateDTO
    {
        [Required]
        public int IdcEmpresa { get; set; }
        [Required, StringLength(120)]
        public string NomChkLst { get; set; } = string.Empty;
        [Range(0, 1)]
        public int BolRspObr { get; set; } = 0;
        [Range(0, int.MaxValue)]
        public int MaxPontos { get; set; } = 0;
    }
}
