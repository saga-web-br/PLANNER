/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect, useCallback, useMemo } from "react";
import Navbar from "../../../components/Navbar/Navbar";
import {
  Box,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  Typography,
  InputAdornment,
  TextField,
  useTheme,
  Switch,
  FormControlLabel,
  Checkbox,
} from "@mui/material";
import { Add, Search as SearchIcon } from "@mui/icons-material";
import api from "../../../services/api";
import { toast } from "react-toastify";
import { idEmpresa, MySwal } from "../../../services/globals";
import { PageHeader } from "../../../components/PageHeader";
import { Column, CustomTable } from "../../../components/Table/GenericTable";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import StyledPaper from "../../../components/StyledPaper";
import { LogoCarregamento } from "../../../components/LogoCarregamento/LogoCarregamento";
import { useTranslation } from "react-i18next";
import axios from "axios";
import QuizIcon from "@mui/icons-material/Quiz";

type Checklist = {
  idcChkLst: number;
  idcEmp: number;
  nomChkLst: string;
  datCri?: string | null;
  idcUsrCri?: number;
  bolRspObr: number;
  maxPontos: number | null;
  qtdGrupos?: number;
};

type ChecklistCreate = {
  nomChkLst: string;
  bolRspObr: number;
  maxPontos: number;
};

type Grupo = {
  idcGrpChkLst: number;
  nomGrpChkLst: string;
  nroItmGrp: number;
  valPesoGrp: number;
};

type PerguntaApi = {
  idcPerChkLst: number;
  idcGrpChkLst: number;
  numeroItemChecklist: number;
  textoPerguntaChecklist: string;
  perguntaObrigatoria: number | boolean;
};

type Pergunta = {
  idcPerChkLst: number;
  idcGrpChkLst: number;
  nroItmChkLst: number;
  txtPerChkLst: string;
  bolPerObr: number;
};

type CatResposta = {
  idcRspChkLst: number;
  txtRspChkLst: string;
};

type OpcaoRel = {
  idcRspChkLst: number;
  nroSeqRsp: number;
  bolRspDft: number;
  vlrPontos: number;
};

type GrupoApi = {
  idcGrpChkLst: number;
  nomeGrupoChecklist: string;
  numeroItemGrupo: number;
  valorPesoGrupo: number;
};

type PerguntaOpcaoResponseDTO = {
  idcRspChkLst: number;
  nroSeqRsp: number;
  bolRspDft: number;
  vlrPontos: number;
};

/* ============== Normalizers/Helpers ============== */
function normalizaCatalogo(raw: any[]): CatResposta[] {
  return (raw ?? []).map((r) => ({
    idcRspChkLst: Number(
      r.idcRspChkLst ?? r.idcrspchkLst ?? r.id ?? r.IDCRSPCHKLST,
    ),
    txtRspChkLst: String(
      r.txtRspChkLst ??
        r.txtrspchkLst ??
        r.texto ??
        r.TXTRSPCHKLS ??
        r.TXTRSPCHKLIST ??
        r.TXTRSPCHK,
    ),
  }));
}
/* ============== Component ============== */
const ChecklistsPage: React.FC = () => {
  const { t } = useTranslation();
  const theme = useTheme();

  // 4) ao FECHAR o modal
  const closePerguntas = () => {
    setOpenPergModal(false);
    resetPergModal();
  };

  // table state
  const [dados, setDados] = useState<Checklist[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [totalCount, setTotalCount] = useState(0);
  const [novaRespostaTexto, setNovaRespostaTexto] = useState("");
  const lastReqRef = React.useRef(0);
  const [orderBy, setOrderBy] = useState<string>("NomChkLst");
  const [orderAsc, setOrderAsc] = useState<boolean>(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [form, setForm] = useState<ChecklistCreate>({
    nomChkLst: "",
    bolRspObr: 0,
    maxPontos: 0,
  });
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [openPergModal, setOpenPergModal] = useState(false);
  const [pergModalTitle, setPergModalTitle] = useState("");
  const [checklistIdSel, setChecklistIdSel] = useState<number | null>(null);
  const [grupos, setGrupos] = useState<Grupo[]>([]);
  const [perguntas, setPerguntas] = useState<Pergunta[]>([]);
  const [catalogo, setCatalogo] = useState<CatResposta[]>([]);
  const [grupoSel, setGrupoSel] = useState<number | "novo" | null>(null);
  const [novoGrupoNome, setNovoGrupoNome] = useState("");
  const [perguntaTexto, setPerguntaTexto] = useState("");
  const [perguntaObrig, setPerguntaObrig] = useState(false);
  const [perguntaAtiva, setPerguntaAtiva] = useState<Pergunta | null>(null);
  const [opcoesEdicao, setOpcoesEdicao] = useState<OpcaoRel[]>([]);
  const openPerguntas = async (idChecklist: number, nome: string) => {
    setGrupos([]);
    setPerguntas([]);
    setGrupoSel(null);
    setNovoGrupoNome("");
    setPerguntaTexto("");
    setPerguntaObrig(false);
    setPerguntaAtiva(null);
    setOpcoesEdicao([]);

    setPergModalTitle(`Perguntas – ${nome}`);
    setChecklistIdSel(idChecklist);
    setOpenPergModal(true);

    await Promise.all([
      carregarGrupos(idChecklist),
      carregarCatalogoRespostas(),
    ]);
  };

  // ========== API ==========
  const carregarGrupos = async (idChecklist: number): Promise<Grupo[]> => {
    const { data } = await api.get<GrupoApi[]>(
      `/Checklist/${idChecklist}/grupos`,
    );
    const normalizados: Grupo[] = data.map((g) => ({
      idcGrpChkLst: g.idcGrpChkLst,
      nomGrpChkLst: g.nomeGrupoChecklist,
      nroItmGrp: g.numeroItemGrupo,
      valPesoGrp: g.valorPesoGrupo,
    }));
    setGrupos(normalizados);
    return normalizados;
  };

  const carregarPerguntasDoGrupo = async (idGrupo: number) => {
    const reqId = ++lastReqRef.current;
    try {
      setPerguntas([]);
      setPerguntaAtiva(null);

      const { data } = await api.get<PerguntaApi[]>(
        `/Checklist/grupos/${idGrupo}/perguntas`,
      );

      if (reqId !== lastReqRef.current) return; // ignora resposta obsoleta

      const normalizadas: Pergunta[] = data.map((p) => ({
        idcPerChkLst: p.idcPerChkLst,
        idcGrpChkLst: p.idcGrpChkLst,
        nroItmChkLst: p.numeroItemChecklist,
        txtPerChkLst: p.textoPerguntaChecklist,
        bolPerObr: Number(p.perguntaObrigatoria),
      }));
      setPerguntas(normalizadas);
    } catch {
      setPerguntas([]); // garante limpo mesmo com erro
    }
  };

  const carregarCatalogoRespostas = async () => {
    try {
      const { data } = await api.get("/Checklist/respostas"); // endpoint que lista SAG_CADRSPCHKLST
      setCatalogo(normalizaCatalogo(data));
    } catch (err) {
      console.warn("Falha ao carregar catálogo:", err);
      setCatalogo([]);
      toast.error("Não foi possível carregar o catálogo de respostas");
    }
  };

  const listarChecklists = async () => {
    try {
      setCarregando(true);
      const resp = await api.get("/Checklist/listar-checklists", {
        params: {
          idcEmpresa: idEmpresa,
          pageNumber: page,
          pageSize,
          orderBy, // << ex.: "NomChkLst"
          ascendente: orderAsc,
        },
      });

      const data = resp.data;
      const itens: Checklist[] = (data.items || []).map((c: Checklist) => ({
        ...c,
        datCri:
          c.datCri && c.datCri !== "0001-01-01T00:00:00"
            ? new Date(c.datCri).toLocaleDateString("pt-BR")
            : null,
      }));

      setDados(itens);
      setTotalCount(data.totalCount || 0);
    } catch (e: any) {
      console.error(e);
      toast.error(
        e?.response?.data?.mensagem ||
          e?.response?.data?.error ||
          "Erro ao listar checklists",
      );
    } finally {
      setCarregando(false);
    }
  };

  const cadastrarChecklist = async () => {
    try {
      if (!form.nomChkLst.trim()) {
        toast.warning("Informe o nome do checklist");
        return;
      }

      const body = {
        idcEmpresa: idEmpresa,
        nomChkLst: form.nomChkLst.trim(),
        bolRspObr: Number(form.bolRspObr),
        maxPontos: Number(form.maxPontos || 0),
      };

      await api.post("/Checklist/cadastrar-checklist", body); // <- sem 'resp'
      toast.success("Checklist cadastrado com sucesso!");

      setOpenDialog(false);
      setForm({ nomChkLst: "", bolRspObr: 0, maxPontos: 0 });
      listarChecklists();
    } catch (err: unknown) {
      const msg = axios.isAxiosError(err)
        ? err.response?.data?.mensagem ||
          err.response?.data?.error ||
          err.message
        : "Erro ao cadastrar checklist";
      toast.error(msg);
    }
  };

  const handleNovo = () => {
    setIsEditing(false);
    setEditingId(null);
    setForm({ nomChkLst: "", bolRspObr: 0, maxPontos: 0 });
    setOpenDialog(true);
  };

  const openEdit = (row: Checklist) => {
    setIsEditing(true);
    setEditingId(row.idcChkLst);
    setForm({
      nomChkLst: row.nomChkLst,
      bolRspObr: Number(row.bolRspObr ?? 0),
      maxPontos: Number(row.maxPontos ?? 0),
    });
    setOpenDialog(true);
  };

  const atualizarChecklist = async () => {
    if (!editingId) return;
    try {
      const body = {
        nomChkLst: form.nomChkLst.trim(),
        bolRspObr: Number(form.bolRspObr),
        maxPontos: Number(form.maxPontos || 0),
      };
      await api.put(`/Checklist/atualizar-checklist/${editingId}`, body);
      toast.success("Checklist atualizado com sucesso!");
      setOpenDialog(false);
      setIsEditing(false);
      setEditingId(null);
      listarChecklists();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.mensagem ||
          err?.response?.data?.error ||
          "Erro ao atualizar checklist",
      );
    }
  };

  const handleDeleteChecklist = async (
    id: number | undefined,
    nome?: string,
  ) => {
    if (!id) return;

    const { isConfirmed } = await MySwal.fire({
      title: t("tela_checklists.confirmar_exclusao_titulo", {
        defaultValue: "Você tem certeza que quer deletar esse checklist?",
      }),
      text: t("tela_checklists.confirmar_exclusao_texto", {
        nome: nome ?? "",
        defaultValue: `Essa ação não poderá ser desfeita.`,
      }),
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: t("tela_checklists.confirmar_exclusao_confirmar", {
        defaultValue: "Sim, deletar checklist",
      }),
      cancelButtonText: t("tela_checklists.confirmar_exclusao_cancelar", {
        defaultValue: "Cancelar",
      }),
    });

    if (!isConfirmed) return;

    try {
      await api.delete(`/Checklist/deletar-checklist/${id}`);
      setDados((prev) => prev.filter((c) => c.idcChkLst !== id));
      toast.success(
        t(
          "tela_checklists.excluido_sucesso",
          "Checklist excluído com sucesso.",
        ),
      );
    } catch (err: unknown) {
      const msg = axios.isAxiosError(err)
        ? err.response?.data?.mensagem ||
          err.response?.data?.error ||
          err.message
        : "Erro ao deletar checklist";
      toast.error(msg);
    }
  };

  const criarGrupo = async () => {
    if (!checklistIdSel) return toast.warning("Checklist não selecionado.");
    const nome = novoGrupoNome.trim();
    if (!nome) return toast.warning("Informe o nome do novo grupo.");

    const nroItmGrp =
      (grupos.length ? Math.max(...grupos.map((g) => g.nroItmGrp)) : 0) + 1;

    const { data } = await api.post<{ id: number }>(
      `/Checklist/${checklistIdSel}/grupos`,
      { nroItmGrp, nomGrpChkLst: nome, valPesoGrp: 1 },
    );

    const novo = {
      idcGrpChkLst: data.id,
      nomGrpChkLst: nome,
      nroItmGrp,
      valPesoGrp: 1,
    };
    setGrupos((prev) => [...prev, novo]);

    setGrupoSel(novo.idcGrpChkLst);
    setNovoGrupoNome("");
    toast.success("Grupo criado.");
  };

  const criarGrupoSeNecessario = async (): Promise<number> => {
    if (grupoSel && grupoSel !== "novo") return Number(grupoSel);
    if (!checklistIdSel) throw new Error("Checklist não selecionado.");
    if (!novoGrupoNome.trim()) throw new Error("Informe o nome do grupo.");
    const body = {
      nroItmGrp: 1,
      nomGrpChkLst: novoGrupoNome.trim(),
      valPesoGrp: 1,
    };
    const { data } = await api.post(
      `/Checklist/${checklistIdSel}/grupos`,
      body,
    );
    await carregarGrupos(checklistIdSel);
    const novoId = Number(data.id);
    setGrupoSel(novoId);
    return novoId;
  };

  const criarPergunta = async () => {
    try {
      const idGrupo = await criarGrupoSeNecessario();
      const body = {
        nroItmChkLst: perguntas.length + 1, // simples incremento local
        txtPerChkLst: perguntaTexto.trim(),
        bolPerObr: perguntaObrig ? 1 : 0,
      };
      await api.post(`/Checklist/grupos/${idGrupo}/perguntas`, body);
      toast.success("Pergunta adicionada.");
      setPerguntaTexto("");
      setPerguntaObrig(false);
      await carregarPerguntasDoGrupo(idGrupo);
    } catch (e: any) {
      toast.error(
        e?.response?.data?.mensagem || e?.message || "Erro ao criar pergunta",
      );
    }
  };

  const abrirEditorRespostas = async (p: Pergunta) => {
    setPerguntaAtiva(p);
    setOpcoesEdicao([]);

    try {
      const { data } = await api.get<PerguntaOpcaoResponseDTO[]>(
        `/Checklist/perguntas/${p.idcPerChkLst}/opcoes`,
      );
      setOpcoesEdicao(
        (data || []).map((o) => ({
          idcRspChkLst: o.idcRspChkLst,
          nroSeqRsp: Number(o.nroSeqRsp) || 0,
          bolRspDft: Number(o.bolRspDft) || 0,
          vlrPontos: Number(o.vlrPontos) || 0,
        })),
      );
    } catch {
      toast.info("Sem opções salvas para esta pergunta.");
    }
  };

  const salvarOpcoesDaPergunta = async () => {
    if (!perguntaAtiva) return;

    try {
      const payload = {
        idcPerChkLst: perguntaAtiva.idcPerChkLst,
        opcoes: opcoesEdicao.map((o) => ({
          idcRspChkLst: o.idcRspChkLst,
          nroSeqRsp: o.nroSeqRsp,
          bolRspDft: o.bolRspDft,
          vlrPontos: o.vlrPontos,
        })),
      };

      await api.post(
        `/Checklist/perguntas/${perguntaAtiva.idcPerChkLst}/opcoes`,
        payload,
      );
      toast.success("Opções salvas.");
    } catch (e: any) {
      toast.error(
        e?.response?.data?.mensagem || e?.message || "Erro ao salvar opções",
      );
    }
  };

  const adicionarRespostaAoCatalogo = async () => {
    const nome = novaRespostaTexto.trim();
    if (!nome) return;

    try {
      const { data } = await api.post("/Checklist/respostas", {
        txtRspChkLst: nome,
      });
      const criada = normalizaCatalogo([data])[0];
      setCatalogo((prev) => [...prev, criada]);
      setNovaRespostaTexto("");
      setOpcoesEdicao((prev) => {
        const nextSeq = prev.length
          ? Math.max(...prev.map((o) => o.nroSeqRsp)) + 1
          : 1;
        return [
          ...prev,
          {
            idcRspChkLst: criada.idcRspChkLst,
            nroSeqRsp: nextSeq,
            bolRspDft: 0,
            vlrPontos: 0,
          },
        ];
      });
      toast.success("Resposta adicionada ao catálogo.");
    } catch (e: any) {
      toast.error(
        e?.response?.data?.mensagem || "Não foi possível criar a resposta",
      );
    }
  };

  // 1) helper para limpar tudo do modal
  const resetPergModal = () => {
    setPergModalTitle("");
    setChecklistIdSel(null);

    setGrupos([]);
    setPerguntas([]);
    setCatalogo([]);

    setGrupoSel(null);
    setNovoGrupoNome("");

    setPerguntaTexto("");
    setPerguntaObrig(false);

    setPerguntaAtiva(null);
    setOpcoesEdicao([]);
  };

  const toggleOpcao = (idcRspChkLst: number) => {
    setOpcoesEdicao((prev) => {
      const i = prev.findIndex((o) => o.idcRspChkLst === idcRspChkLst);
      if (i >= 0) return prev.filter((o) => o.idcRspChkLst !== idcRspChkLst); // remove
      const nextSeq = prev.length
        ? Math.max(...prev.map((o) => o.nroSeqRsp)) + 1
        : 1;
      return [
        ...prev,
        { idcRspChkLst, nroSeqRsp: nextSeq, bolRspDft: 0, vlrPontos: 0 },
      ];
    });
  };

  const setCampoOpcao = (id: number, field: keyof OpcaoRel, value: number) => {
    setOpcoesEdicao((prev) =>
      prev.map((o) => (o.idcRspChkLst === id ? { ...o, [field]: value } : o)),
    );
  };

  const marcarDefault = (id: number, v: 0 | 1) => {
    setOpcoesEdicao((prev) =>
      prev.map((o) => ({
        ...o,
        bolRspDft: o.idcRspChkLst === id ? v : 0,
      })),
    );
  };

  // ========== Effects ==========
  useEffect(() => {
    listarChecklists();
  }, [page, pageSize, orderBy, orderAsc]);

  useEffect(() => {
    setPerguntas([]);
    setPerguntaAtiva(null);
    if (grupoSel && grupoSel !== "novo") {
      carregarPerguntasDoGrupo(Number(grupoSel));
    }
  }, [grupoSel]);

  // filtro local por texto
  const dadosFiltrados = useMemo(() => {
    const s = searchText.toLowerCase();
    return dados.filter(
      (c) =>
        c.nomChkLst.toLowerCase().includes(s) ||
        String(c.maxPontos ?? "").includes(s) ||
        String(c.qtdGrupos ?? "").includes(s),
    );
  }, [dados, searchText]);

  // ========== Tabela ==========

  const handleSortRequest = useCallback(
    (property: string) => {
      const map: Record<string, string> = {
        nomChkLst: "NomChkLst",
        maxPontos: "MaxPontos",
        qtdGrupos: "QtdGrupos",
      };
      const serverProp = map[property] || "NomChkLst";
      const isAsc = orderBy === serverProp && orderAsc;
      setOrderAsc(!isAsc);
      setOrderBy(serverProp);
    },
    [orderAsc, orderBy],
  );

  const columns: Column<Checklist>[] = [
    {
      key: "nomChkLst",
      label: "Nome",
      sortable: true,
      minWidth: 220,
    },
    {
      key: "qtdGrupos",
      label: "Grupos",
      sortable: true,
      align: "center",
      minWidth: 90,
      render: (v) => <b>{v ?? 0}</b>,
    },
    {
      key: "maxPontos",
      label: "Máx. Pontos",
      sortable: true,
      align: "center",
      minWidth: 120,
      render: (v) => v ?? 0,
    },
    {
      key: "bolRspObr",
      label: "Obrigatório",
      align: "center",
      minWidth: 120,
      render: (v) => (Number(v) === 1 ? "Sim" : "Não"),
    },
    {
      key: "datCri",
      label: "Data criação",
      align: "center",
      minWidth: 140,
    },
    {
      key: "acoes" as any,
      label: "Ações",
      align: "center",
      minWidth: 120,
      render: (_, row) => (
        <Box sx={{ display: "flex", gap: 0.5, justifyContent: "center" }}>
          {/* Editar */}
          <IconButton
            size="small"
            aria-label="editar"
            onClick={(e) => {
              e.stopPropagation();
              openEdit(row);
            }}
          >
            <EditIcon fontSize="small" />
          </IconButton>

          {/* Perguntas */}
          <IconButton
            size="small"
            aria-label="perguntas"
            onClick={(e) => {
              e.stopPropagation();
              openPerguntas(row.idcChkLst, row.nomChkLst);
            }}
          >
            <QuizIcon fontSize="small" />
          </IconButton>

          {/* Deletar */}
          <IconButton
            size="small"
            aria-label="deletar"
            onClick={(e) => {
              e.stopPropagation();
              handleDeleteChecklist(row.idcChkLst, row.nomChkLst);
            }}
            sx={{ color: (theme) => theme.palette.error.main }}
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Box>
      ),
    },
  ];

  return (
    <Box sx={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      <Navbar />
      <Box
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          height: "100vh",
          overflow: "hidden",
        }}
      >
        <PageHeader title="Checklists" />
        <Box
          component="main"
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            pt: 2,
            pb: { xs: 1, sm: 2, md: 2 },
            px: {
              xs: theme.spacing(1),
              sm: theme.spacing(2),
              md: theme.spacing(2.5),
            },
            overflow: "hidden",
          }}
        >
          <StyledPaper
            sx={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              m: 0,
            }}
          >
            <Box
              sx={{ flexShrink: 0, pb: 1, borderBottom: "1px solid #e0e0e0" }}
            >
              <Box
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", sm: "row" },
                  gap: 2,
                  justifyContent: "space-between",
                }}
              >
                <TextField
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Buscar checklist..."
                  variant="outlined"
                  size="small"
                  sx={{ width: { xs: "100%", sm: 320 } }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                />
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={handleNovo}
                >
                  Novo checklist
                </Button>
              </Box>
            </Box>

            {/* tabela */}
            <Box sx={{ flex: 1, overflow: "hidden", position: "relative" }}>
              {carregando ? (
                <Box
                  sx={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <LogoCarregamento />
                </Box>
              ) : (
                <CustomTable
                  data={dadosFiltrados}
                  columns={columns}
                  maxHeight="100%"
                  orderBy={orderBy}
                  orderAsc={orderAsc}
                  onSortRequest={handleSortRequest}
                  externalPagination={{
                    count: totalCount,
                    page: page - 1,
                    rowsPerPage: pageSize,
                    onPageChange: (_, newPage) => setPage(newPage + 1),
                    onRowsPerPageChange: (e) => {
                      setPageSize(parseInt(e.target.value, 10));
                      setPage(1);
                    },
                    showTotalCount: true,
                  }}
                />
              )}

              {!carregando && dadosFiltrados.length === 0 && searchText && (
                <Box sx={{ p: 4, textAlign: "center" }}>
                  <Typography variant="body1" color="text.secondary">
                    Nenhum checklist encontrado para “{searchText}”.
                  </Typography>
                </Box>
              )}
            </Box>
          </StyledPaper>
        </Box>

        {/* diálogo de cadastro */}
        <Dialog
          open={openDialog}
          onClose={() => setOpenDialog(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle sx={{ fontWeight: 700 }}>
            {isEditing ? "Editar checklist" : "Cadastrar novo checklist"}
          </DialogTitle>
          <DialogContent sx={{ pt: 2, display: "grid", gap: 2 }}>
            <TextField
              label="Nome do checklist"
              value={form.nomChkLst}
              onChange={(e) =>
                setForm((f) => ({ ...f, nomChkLst: e.target.value }))
              }
              fullWidth
              autoFocus
            />
            <TextField
              type="number"
              label="Máx. Pontos"
              value={form.maxPontos}
              onChange={(e) =>
                setForm((f) => ({ ...f, maxPontos: Number(e.target.value) }))
              }
              inputProps={{ min: 0 }}
              fullWidth
            />

            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Switch
                checked={form.bolRspObr === 1}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    bolRspObr: e.target.checked ? 1 : 0,
                  }))
                }
              />
              <Typography>Respostas obrigatórias</Typography>
            </Box>

            <Box
              sx={{
                display: "flex",
                justifyContent: "flex-end",
                gap: 1,
                mt: 1,
              }}
            >
              <Button onClick={() => setOpenDialog(false)}>Cancelar</Button>
              <Button
                variant="contained"
                onClick={isEditing ? atualizarChecklist : cadastrarChecklist}
              >
                {isEditing ? "Salvar alterações" : "Salvar"}
              </Button>
            </Box>
          </DialogContent>
        </Dialog>

        <Dialog
          open={openPergModal}
          onClose={closePerguntas}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle sx={{ fontWeight: 700 }}>{pergModalTitle}</DialogTitle>
          <DialogContent sx={{ pt: 2 }}>
            {/* Seletor de grupo + novo grupo */}
            <Box sx={{ display: "flex", gap: 2, alignItems: "center", mb: 2 }}>
              <TextField
                select
                label="Grupo"
                value={
                  grupoSel === null
                    ? ""
                    : grupoSel === "novo"
                      ? "novo"
                      : String(grupoSel)
                }
                onChange={(e) => {
                  const v = e.target.value;
                  if (v === "") {
                    setGrupoSel(null);
                    setPerguntas([]);
                    return;
                  }
                  if (v === "novo") {
                    setGrupoSel("novo");
                    return;
                  }
                  const id = Number(v);
                  setGrupoSel(id);
                  carregarPerguntasDoGrupo(id);
                }}
                SelectProps={{ native: true }}
                sx={{ minWidth: 260 }}
              >
                <option value=""></option>
                {grupos.map((g) => (
                  <option key={g.idcGrpChkLst} value={g.idcGrpChkLst}>
                    {g.nomGrpChkLst}
                  </option>
                ))}
                <option value="novo">+ Novo grupo…</option>
              </TextField>

              {grupoSel === "novo" && (
                <>
                  <TextField
                    label="Nome do novo grupo"
                    value={novoGrupoNome}
                    onChange={(e) => setNovoGrupoNome(e.target.value)}
                    sx={{ minWidth: 260, ml: 2 }}
                  />
                  <Button
                    variant="contained"
                    sx={{ ml: 1 }}
                    onClick={criarGrupo}
                    disabled={!novoGrupoNome.trim()}
                  >
                    Salvar grupo
                  </Button>
                </>
              )}
            </Box>

            {/* Lista de perguntas do grupo */}
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
                Perguntas do grupo
              </Typography>

              {(!grupoSel || grupoSel === "novo") && (
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 2 }}
                >
                  Selecione um grupo existente ou crie um novo para
                  listar/adicionar perguntas.
                </Typography>
              )}

              {grupoSel && grupoSel !== "novo" && (
                <Box sx={{ display: "grid", gap: 1 }}>
                  {perguntas.map((p) => (
                    <Box
                      key={p.idcPerChkLst}
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        p: 1,
                        border: "1px solid #eee",
                        borderRadius: 1,
                      }}
                    >
                      <Typography>
                        {p.txtPerChkLst}{" "}
                        {p.bolPerObr ? <strong>(Obrigatória)</strong> : null}
                      </Typography>
                      <Button
                        size="small"
                        onClick={() => abrirEditorRespostas(p)}
                      >
                        Respostas…
                      </Button>
                    </Box>
                  ))}
                  {/* Criar nova pergunta */}
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: "1fr 140px 120px",
                      gap: 1,
                      mt: 1,
                    }}
                  >
                    <TextField
                      label="Nova pergunta"
                      value={perguntaTexto}
                      onChange={(e) => setPerguntaTexto(e.target.value)}
                    />
                    <TextField
                      select
                      label="Obrigatória?"
                      value={perguntaObrig ? 1 : 0}
                      onChange={(e) =>
                        setPerguntaObrig(Number(e.target.value) === 1)
                      }
                      SelectProps={{ native: true }}
                    >
                      <option value={0}>Não</option>
                      <option value={1}>Sim</option>
                    </TextField>
                    <Button variant="contained" onClick={criarPergunta}>
                      Adicionar
                    </Button>
                  </Box>
                </Box>
              )}
              {/* Editor de respostas (aparece quando uma pergunta é selecionada) */}
              {perguntaAtiva && (
                <Box
                  sx={{
                    mt: 3,
                    p: 2,
                    border: "1px dashed #bbb",
                    borderRadius: 2,
                  }}
                >
                  <Typography
                    variant="subtitle1"
                    sx={{ fontWeight: 700, mb: 1 }}
                  >
                    Respostas para: {perguntaAtiva.txtPerChkLst}
                  </Typography>
                  {/* NOVA RESPOSTA NO CATÁLOGO */}
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: "1fr 160px",
                      gap: 1,
                      mb: 2,
                    }}
                  >
                    <TextField
                      size="small"
                      label="Nova resposta do catálogo"
                      value={novaRespostaTexto}
                      onChange={(e) => setNovaRespostaTexto(e.target.value)}
                      placeholder="ex.: SIM, NÃO, TALVEZ..."
                    />
                    <Button
                      variant="outlined"
                      onClick={adicionarRespostaAoCatalogo}
                      disabled={!novaRespostaTexto.trim()}
                    >
                      Adicionar ao catálogo
                    </Button>
                  </Box>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    Selecione no catálogo e ajuste sequência, default e pontos.
                  </Typography>
                  {/* catálogo + seleção */}
                  <Box sx={{ display: "grid", gap: 1 }}>
                    {catalogo.map((opt) => {
                      const sel = opcoesEdicao.find(
                        (o) => o.idcRspChkLst === opt.idcRspChkLst,
                      );
                      const checked = Boolean(sel);
                      return (
                        <Box
                          key={opt.idcRspChkLst}
                          sx={{
                            display: "grid",
                            gridTemplateColumns: "1fr 90px 120px 120px",
                            alignItems: "center",
                            gap: 1,
                            p: 1,
                            border: "1px solid #eee",
                            borderRadius: 1,
                          }}
                        >
                          {/* catálogo (checkbox) */}
                          <FormControlLabel
                            control={
                              <Checkbox
                                checked={checked}
                                onChange={() => toggleOpcao(opt.idcRspChkLst)}
                              />
                            }
                            label={opt.txtRspChkLst}
                          />

                          {/* seq */}
                          <TextField
                            size="small"
                            type="number"
                            label="Seq."
                            value={sel?.nroSeqRsp ?? ""}
                            onChange={(e) =>
                              setCampoOpcao(
                                opt.idcRspChkLst,
                                "nroSeqRsp",
                                Number(e.target.value),
                              )
                            }
                          />

                          {/* default (somente uma) */}
                          <TextField
                            size="small"
                            select
                            label="Default"
                            value={sel?.bolRspDft ?? 0}
                            onChange={(e) =>
                              marcarDefault(
                                opt.idcRspChkLst,
                                Number(e.target.value) as 0 | 1,
                              )
                            }
                            SelectProps={{ native: true }}
                          >
                            <option value={0}>Não</option>
                            <option value={1}>Sim</option>
                          </TextField>

                          {/* pontos */}
                          <TextField
                            size="small"
                            type="number"
                            label="Pontos"
                            value={sel?.vlrPontos ?? ""}
                            onChange={(e) =>
                              setCampoOpcao(
                                opt.idcRspChkLst,
                                "vlrPontos",
                                Number(e.target.value),
                              )
                            }
                          />
                        </Box>
                      );
                    })}
                  </Box>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "flex-end",
                      gap: 1,
                      mt: 2,
                    }}
                  >
                    <Button onClick={() => setPerguntaAtiva(null)}>
                      Fechar
                    </Button>
                    <Button
                      variant="contained"
                      onClick={salvarOpcoesDaPergunta}
                    >
                      Salvar opções
                    </Button>
                  </Box>
                </Box>
              )}
            </Box>
          </DialogContent>
        </Dialog>
      </Box>
    </Box>
  );
};
export default ChecklistsPage;
