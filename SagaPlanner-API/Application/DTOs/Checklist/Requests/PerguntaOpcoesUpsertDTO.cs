using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace SagaPlanner_API.Application.DTOs.Checklist.Requests
{
    public class PerguntaOpcoesUpsertDTO
    {
        [Required]
        public int IdcPerChkLst { get; set; }
        [Required]
        public List<OpcaoLinha> Opcoes { get; set; } = new();
        public class OpcaoLinha
        {
            [Required]
            public int IdcRspChkLst { get; set; }
            [Range(1, int.MaxValue)]
            public int NroSeqRsp { get; set; }
            [Range(0, 1)]
            public int BolRspDft { get; set; }
            [Range(0, int.MaxValue)]
            public int VlrPontos { get; set; }
        }
    }
}
