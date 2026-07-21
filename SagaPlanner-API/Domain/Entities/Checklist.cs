using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

[Table("SAG_CADCHKLST")]
public class Checklist
{
    [Key]
    [Column("IDCCHKLST")]
    public int IdcChkLst { get; set; }
    [Column("IDCEMP")] public int IdcEmpresa { get; set; }
    [Column("NOMCHKLST")] public string NomChkLst { get; set; } = "";
    [Column("DATCRI")] public DateTime DataCriacao { get; set; }
    [Column("IDCUSRCRI")] public int? IdcUsuarioCriacao { get; set; }
    [Column("BOLRSPOBR")] public int BolRespostaObrigatoria { get; set; }
    [Column("MAXPONTOS")] public int? MaxPontos { get; set; }
}
[Table("SAG_CADGRPCHKLST")]
public class GrupoChecklist
{
    [Key]
    [Column("IDCGRPCHKLST")]
    public int IdcGrpChkLst { get; set; }
    [Column("IDCCHKLST")] public int IdcChkLst { get; set; }
    [Column("NROITMGRP")] public int NumeroItemGrupo { get; set; }
    [Column("NOMGRPCHKLST")] public string NomeGrupoChecklist { get; set; } = "";
    [Column("VALPESOGRP")] public int ValorPesoGrupo { get; set; }
}
[Table("SAG_CADPERCHKLST")]
public class PerguntaChecklist
{
    [Key]
    [Column("IDCPERCHKLST")]
    public int IdcPerChkLst { get; set; }
    [Column("IDCGRPCHKLST")] public int IdcGrpChkLst { get; set; }
    [Column("NROITMCHKLST")] public int NumeroItemChecklist { get; set; }
    [Column("TXTPERCHKLST")] public string TextoPerguntaChecklist { get; set; } = "";
    [Column("BOLPEROBR")] public int PerguntaObrigatoria { get; set; }
}
[Table("SAG_CADRSPCHKLST")]
public class RespostaCatalogoChecklist
{
    [Key]
    [Column("IDCRSPCHKLST")]
    public int IdcRspChkLst { get; set; }
    [Column("TXTRSPCHKLST")] public string TextoRespostaChecklist { get; set; } = "";
}

[Table("SAG_RELPERRSPCHKLST")]
public class RelacaoPerguntaRespostaChecklist
{
    [Key]
    [Column("IDCRELPRRSPCHKLST")]
    public int IdcRelPerRspChkLst { get; set; }
    [Column("IDCPERCHKLST")] public int IdcPerChkLst { get; set; }
    [Column("IDCRSPCHKLST")] public int IdcRspChkLst { get; set; }
    [Column("NROSEQRSP")] public int? NumeroSequenciaResposta { get; set; }
    [Column("BOLRSPDFT")] public int RespostaDefault { get; set; }
    [Column("VLRPONTOS")] public int ValorPontos { get; set; }
}

// respostas da checklist
// "cabeçalho" da checklist
[Table("SAG_MOVCHKLST")]
public class MovimentacaoCabecalhoCheckList
{
    [Key]
    [Column("IDCMOVCHKLST")]
    public int IdcCabecalhoCheckList { get; set; }
    [Column("IDCCHKLST")]
    public int IdcChecklist { get; set; }
    [Column("IDCSITCHK")]
    public int IdcSituacaoCheckList { get; set; }
    [Column("IDCLOCATV")]
    public int IdcLocalAtividade { get; set; }
    [Column("IDCUSR")]
    public int IdcUsuario { get; set; }
    [Column("DATLAN")]
    public DateTime DataLancamento { get; set; }
    [Column("TXTOBS")]
    public string? TextoObservacao { get; set; } = "";
    [Column("NUMPESO")]
    public int NumeroPeso { get; set; }
}

// respostas para as perguntas da checklist
[Table("SAG_RELMOVRSPCHKLST")]
public class RelacaoMovimentacaoRespostaChecklist
{
    [Key]
    [Column("IDCMOVRSPCHKLST")]
    public int IdcMovimentacaoRespostaChecklist { get; set; }
    [Column("IDCRELPERRSP")]
    public int IdcPerguntaRespostaChecklist { get; set; }
    [Column("IDCMOVCHKLST")]
    public int IdcCabecalhoCheckList { get; set; }
    [Column("TXTOBS")]
    public string? TextoObservacao { get; set; } = "";
}
