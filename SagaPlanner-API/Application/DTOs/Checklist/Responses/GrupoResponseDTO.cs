namespace SagaPlanner_API.Application.DTOs.Checklist.Responses
{
    public class GrupoResponseDTO
    {
        public int IdcGrpChkLst { get; set; }
        public int IdcChkLst { get; set; }
        public int NroItmGrp { get; set; }
        public string NomGrpChkLst { get; set; } = string.Empty;
        public int ValPesoGrp { get; set; }
        public int QtdPerguntas { get; set; }
    }
}
