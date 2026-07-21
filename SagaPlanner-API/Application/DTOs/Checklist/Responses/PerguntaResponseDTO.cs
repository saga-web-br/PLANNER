namespace SagaPlanner_API.Application.DTOs.Checklist.Responses
{
    public class PerguntaResponseDTO
    {
        public int IdcPerChkLst { get; set; }
        public int IdcGrpChkLst { get; set; }
        public int NroItmChkLst { get; set; }
        public string TxtPerChkLst { get; set; } = string.Empty;
        public int BolPerObr { get; set; }
    }
}
