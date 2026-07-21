namespace SagaPlanner_API.Application.DTOs.Checklist.Responses
{
    public class OpcaoRespostaResponseDTO
    {
        public int IdcRelPerRsp { get; set; }
        public int IdcPerChkLst { get; set; }
        public int IdcRspChkLst { get; set; }
        public int NroSeqRsp { get; set; }
        public int BolRspDft { get; set; }
        public int VlrPontos { get; set; }
        public string TxtRspChkLst { get; set; } = string.Empty;
    }
}
