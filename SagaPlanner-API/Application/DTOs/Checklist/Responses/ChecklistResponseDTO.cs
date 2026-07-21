namespace SagaPlanner_API.Application.DTOs.Checklist.Responses
{
    public class ChecklistResponseDTO
    {
        public int IdcChkLst { get; set; }
        public int IdcEmp { get; set; }
        public string NomChkLst { get; set; } = string.Empty;
        public DateTime? DatCri { get; set; }
        public int? IdcUsrCri { get; set; }
        public int? BolRspObr { get; set; }
        public int? MaxPontos { get; set; }
        public int QtdGrupos { get; set; }
    }

    public class OpcaoRespostaDTO
    {
        public int IdcRspChkLst { get; set; }
        public string TextoResposta { get; set; } = string.Empty;
        public int? NroSeqRsp { get; set; }
        public bool BolRspDft { get; set; }
        public int VlrPontos { get; set; }
    }

    public class PerguntaDetalhadaDTO
    {
        public int IdcPerChkLst { get; set; }
        public string TextoPerguntaChecklist { get; set; } = string.Empty;
        public bool PerguntaObrigatoria { get; set; }
        public int NumeroItemChecklist { get; set; }
        public List<OpcaoRespostaDTO> Opcoes { get; set; } = new();
    }

    public class GrupoDetalhadoDTO
    {
        public int IdcGrpChkLst { get; set; }
        public string NomeGrupoChecklist { get; set; } = string.Empty;
        public int NumeroItemGrupo { get; set; }
        public List<PerguntaDetalhadaDTO> Perguntas { get; set; } = new();
    }

    public class ChecklistDetalhadoResponseDTO
    {
        public int IdcChkLst { get; set; }
        public string NomChkLst { get; set; } = string.Empty;
        public bool BolRspObr { get; set; }
        public int MaxPontos { get; set; }
        public List<GrupoDetalhadoDTO> Grupos { get; set; } = new();
    }

    public class CabecalhoMovimentacaoChecklistResponseDTO
    {
        public int IdcCabecalhoCheckList { get; set; }
        public int IdcChecklist { get; set; }
        public string NomChkLst { get; set; } = string.Empty;
        public int IdcSituacaoCheckList { get; set; }
        public int IdcLocalAtividade { get; set; }
        public int IdcUsuario { get; set; }
        public int? IdcUsuarioCriacao { get; set; }
        public DateTime DataLancamento { get; set; }
        public string TextoObservacao { get; set; } = string.Empty;
        public int NumeroPeso { get; set; }
    }

    // respostas

    public class ChecklistRespondidoDetalhadoDTO
    {
        public int IdcCabecalhoCheckList { get; set; }
        public int IdcChecklist { get; set; } 
        public string NomChkLst { get; set; } = "";
        public DateTime DataLancamento { get; set; }
        public int IdcUsuario { get; set; }
        public string? TextoObservacaoGeral { get; set; }
        public List<GrupoRespondidoDTO> Grupos { get; set; } = new();
    }

    public class GrupoRespondidoDTO
    {
        public int IdcGrpChkLst { get; set; }
        public string NomeGrupoChecklist { get; set; } = "";
        public int NumeroItemGrupo { get; set; }
        public List<PerguntaRespondidaDTO> Perguntas { get; set; } = new();
    }

    public class PerguntaRespondidaDTO
    {
        public int IdcPerChkLst { get; set; }
        public string TextoPerguntaChecklist { get; set; } = "";
        public int NumeroItemChecklist { get; set; }
        public bool PerguntaObrigatoria { get; set; }

        public int? IdcRespostaEscolhida { get; set; }

        public string? TextoRespostaEscolhida { get; set; }

        public int PontosObtidos { get; set; }

        public string? ObservacaoDaResposta { get; set; }
    }
}
