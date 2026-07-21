/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useEffect, useState, useRef, useMemo } from "react";
import Navbar from "../../components/Navbar/Navbar";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import {
  Box,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import api from "../../services/api";
import { toast } from "react-toastify";
import { PageHeader } from "../../components/PageHeader";
import { Column, CustomTable } from "../../components/Table/GenericTable";
import StyledPaper from "../../components/StyledPaper";

// === DTO vindo da API de Indicadores Diários ===
export interface IIndicadorDiarioDTO {
  datagd: string;           // "2025-07-09T00:00:00"
  nomtipope: string;
  qtdagd: number;
  qtdagd_PND: number;
  qtdtrp: number;
  qtdrta: number;
  qtdvec: number;
  tempo_MED_ESP: number | null;
  tempo_MED_OPE: number | null;
  tempo_MED_TOT: number | null;
}

// === Linha exibida na tabela (com campos derivados/formatados) ===
type IIndicadoresRowView = {
  data: string;                // dd/MM/yyyy (derivado de datagd)
  nomtipope: string;
  qtdagd: number;
  qtdagd_PND: number;
  qtdFinalizados: number;      // derivado: qtdagd - qtdagd_PND
  qtdtrp: number;
  qtdrta: number;
  qtdvec: number;
  tempo_MED_ESP: string;       // "1422.95" ou "-"
  tempo_MED_OPE: string;
  tempo_MED_TOT: string;
};

type Option = { value: string; label: string };

const TIPO_OPCOES_FALLBACK: Option[] = [
  { value: "", label: "Todos" },
  { value: "1", label: "Entrada" },
  { value: "2", label: "Saída" },
  { value: "3", label: "Interno" },
];

const IndicadoresDiariosPage: React.FC = () => {
  // Filtros
  const [periodoInicio, setPeriodoInicio] = useState(
    new Date(new Date().getFullYear(), 0, 1).toISOString().slice(0, 10) // 1º dia do ano
  );
  const [periodoFim, setPeriodoFim] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [idTipoOperacao, setIdTipoOperacao] = useState<string>(""); // opcional (ID numérico)

  // Dados
  const [rowsApi, setRowsApi] = useState<IIndicadorDiarioDTO[]>([]);
  const dadosIniciaisRef = useRef<IIndicadorDiarioDTO[] | null>(null);

  // Helpers
  const formatDateBR = (d: Date) =>
    d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });

  const [tipoOpcoes] = useState<Option[]>(TIPO_OPCOES_FALLBACK);

  // Carregar indicadores
  const carregarDados = async () => {
    try {
      const siteId = localStorage.getItem("SITE_ID");
      if (!siteId) {
        toast.warn("Defina/seleciona o site antes de carregar os indicadores.");
        setRowsApi([]);
        return;
      }
  
      if (!periodoInicio || !periodoFim) {
        toast.warn("Informe o período (Início e Final).");
        return;
      }
  
      const params = {
        idcSite: siteId!,
        dataIni: periodoInicio,
        dataFim: periodoFim,
        ...(idTipoOperacao.trim() !== "" ? { idTipoOperacao: idTipoOperacao.trim() } : {}),
      };
      if (idTipoOperacao.trim() !== "") params.idTipoOperacao = idTipoOperacao.trim();
  
      const { data } = await api.get<IIndicadorDiarioDTO[]>(
        "/Agendamento/relatorio/indicadores-diarios",
        { params }
      );
  
      const normalized = (data ?? []).map(normalizeItem);
  
      setRowsApi(normalized);
      if (!dadosIniciaisRef.current) dadosIniciaisRef.current = normalized;
  
      // Opcional: debug
      // console.log("normalized[0]", normalized[0]);
    } catch (error) {
      console.error(error);
      toast.error("Erro ao carregar Indicadores Diários.");
    }
  };
 

  type NumericLike = number | string | null | undefined;
  
  type ApiIndicadorRaw = {
    datagd?: string;
    nomtipope?: string;
    qtdagd?: NumericLike;
    qtdagd_PND?: NumericLike;
    qtdtrp?: NumericLike;
    qtdrta?: NumericLike;
    qtdvec?: NumericLike;
    tempO_MED_ESP?: NumericLike;
    tempO_MED_OPE?: NumericLike;
    tempO_MED_TOT?: NumericLike;    // possíveis chaves dos tempos
  };
  
  const normalizeItem = (x: ApiIndicadorRaw): IIndicadorDiarioDTO => ({
    datagd: x.datagd ?? "",
    nomtipope: x.nomtipope ?? "",
    qtdagd: Number(x.qtdagd ?? 0),
    qtdagd_PND: Number(x.qtdagd_PND ?? 0),
    qtdtrp: Number(x.qtdtrp ?? 0),
    qtdrta: Number(x.qtdrta ?? 0),
    qtdvec: Number(x.qtdvec ?? 0),
  
    tempo_MED_ESP: Number(x.tempO_MED_ESP ?? 0),
    tempo_MED_OPE: Number(x.tempO_MED_OPE ?? 0),
    tempo_MED_TOT: Number(x.tempO_MED_TOT ?? 0),
  });
  
  
  useEffect(() => {
    carregarDados();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Monta linhas para tabela com campos derivados/formatados
  const dadosTabela: IIndicadoresRowView[] = useMemo(() => {
    const toStr = (v: number | null | undefined) =>
      v == null || Number.isNaN(v) ? "-" : (Math.round(v * 100) / 100).toFixed(2);
  
    return (rowsApi || []).map((r) => {
      const d = r.datagd ? new Date(r.datagd) : null;
      const dataFmt = d ? formatDateBR(d) : "";
      const qtdFinalizados = Number(r.qtdagd || 0) - Number(r.qtdagd_PND || 0);
  
      return {
        data: dataFmt,
        nomtipope: r.nomtipope,
        qtdagd: r.qtdagd,
        qtdagd_PND: r.qtdagd_PND,
        qtdFinalizados,
        qtdtrp: r.qtdtrp,
        qtdrta: r.qtdrta,
        qtdvec: r.qtdvec,
        tempo_MED_ESP: toStr(r.tempo_MED_ESP),
        tempo_MED_OPE: toStr(r.tempo_MED_OPE),
        tempo_MED_TOT: toStr(r.tempo_MED_TOT),
      };
    });
  }, [rowsApi]);  

  // Colunas
  const columns: Column<IIndicadoresRowView>[] = [
    { key: "data", label: "Data", sortable: true },
    { key: "nomtipope", label: "Tipo de Operação", sortable: true },
    { key: "qtdagd", label: "Agendamentos", sortable: true },
    { key: "qtdagd_PND", label: "Pendentes", sortable: true },
    { key: "qtdFinalizados", label: "Finalizados", sortable: true },
    { key: "qtdtrp", label: "Transportadoras (dist.)", sortable: true },
    { key: "qtdrta", label: "Rotas (dist.)", sortable: true },
    { key: "qtdvec", label: "Veículos (dist.)", sortable: true },
    { key: "tempo_MED_ESP", label: "T. Médio Espera (min)", sortable: true },
    { key: "tempo_MED_OPE", label: "T. Médio Operação (min)", sortable: true },
    { key: "tempo_MED_TOT", label: "T. Médio Total (min)", sortable: true },
  ];

  const exportarExcel = () => {
    const rows = dadosTabela;
    if (!rows.length) {
      toast.warning("Nenhum dado para exportar");
      return;
    }
    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "IndicadoresDiarios");
    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const blob = new Blob([excelBuffer], { type: "application/octet-stream" });
    saveAs(blob, `indicadores_diarios_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const limparFiltros = () => {
    setPeriodoInicio(new Date(new Date().getFullYear(), 0, 1).toISOString().slice(0, 10));
    setPeriodoFim(new Date().toISOString().slice(0, 10));
    setIdTipoOperacao("");
    if (dadosIniciaisRef.current) setRowsApi(dadosIniciaisRef.current);
    else carregarDados();
  };

  return (
    <Box sx={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      {/* Lateral fixa */}
      <Navbar />

      {/* Conteúdo */}
      <Box
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          height: "100vh",
          overflow: "hidden",
        }}
      >
        <PageHeader title="Indicadores Diários" />

        <Box
          component="main"
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            pt: 2,
            pb: { xs: 1, sm: 2, md: 2 },
            px: { xs: 1, sm: 2, md: 2.5 },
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
            {/* Barra de filtros */}
            <Box
              sx={{
                flexShrink: 0,
                pb: 1.25,
                borderBottom: "1px solid #e0e0e0",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: { xs: 1.5, sm: 2 },
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                {/* Filtros */}
                <Box
                  sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: { xs: 1, sm: 1.5 },
                    flex: "1 1 600px",
                    minWidth: 0,
                  }}
                >
                  <TextField
                    label="Início"
                    type="date"
                    value={periodoInicio}
                    onChange={(e) => setPeriodoInicio(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                    size="small"
                  />
                  <TextField
                    label="Final"
                    type="date"
                    value={periodoFim}
                    onChange={(e) => setPeriodoFim(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                    size="small"
                  />
                <FormControl size="small" sx={{ minWidth: 220 }}>
                <InputLabel id="tipo-op-label">Tipo de Operação</InputLabel>
                <Select
                    labelId="tipo-op-label"
                    value={idTipoOperacao}
                    label="Tipo de Operação"
                    onChange={(e) => setIdTipoOperacao(String(e.target.value))}
                >
                    {tipoOpcoes.map(op => (
                    <MenuItem key={op.value} value={op.value}>{op.label}</MenuItem>
                    ))}
                </Select>
                </FormControl>

                </Box>

                {/* Botões */}
                <Box
                  sx={{
                    display: "flex",
                    gap: 1,
                    flexWrap: "wrap",
                    flex: "0 0 auto",
                    alignSelf: { xs: "stretch", md: "center" },
                  }}
                >
                  <Button variant="contained" onClick={limparFiltros} sx={{ flexShrink: 0 }}>
                    Limpar
                  </Button>
                  <Button
                    variant="contained"
                    onClick={() => carregarDados()}
                    sx={{ flexShrink: 0 }}
                  >
                    Filtrar
                  </Button>
                  <Button
                    variant="contained"
                    color="success"
                    onClick={exportarExcel}
                    sx={{ flexShrink: 0 }}
                  >
                    Exportar Excel
                  </Button>
                </Box>
              </Box>
            </Box>

            {/* Tabela */}
            <Box sx={{ flex: 1, overflow: "hidden" }}>
              <CustomTable<IIndicadoresRowView>
                columns={columns}
                data={dadosTabela}
                maxHeight="100%"
              />
            </Box>
          </StyledPaper>
        </Box>
      </Box>
    </Box>
  );
};

export default IndicadoresDiariosPage;

