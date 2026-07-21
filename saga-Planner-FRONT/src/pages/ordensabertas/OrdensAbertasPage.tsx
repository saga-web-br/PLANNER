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

type Option = { value: string; label: string };

// === DTO vindo da API (mesmos aliases do SELECT) ===
export interface IRelatorioOrdemDTO {
  data: string | null;
  tipoOperacao: string | null;
  rota: string | null;
  numeroOrdem: string | null;
  loteWms: number | null;
  proprietario: string | null;
  transportadora: string | null;
  observacao: string | null;
  numeroAgrupamento: string | null;
  quantidadeOrdemCarga: number | string | null;
  pesoCarga: number | string | null;
  numeroVolumeCarga: number | string | null;
  valorCarga: number | string | null;
  localPrevisto: string | null;
  situacaoCarga: string | null;
  ceps: string | null;
}

type IOrdemRowView = {
  data: string;           // dd/MM/yyyy
  tipo: string;
  rota: string;
  ordem: string;
  loteWms: string;
  proprietario: string;
  transportadora: string;
  localPrevisto: string;
  situacao: string;
  ceps: string;
  qtdCarga: string;
  pesoCarga: string;
  volumes: string;
  valorCarga: string;
  observacao: string;
};

const TIPO_OPCOES_FALLBACK: Option[] = [
  { value: "", label: "Todos" },
  { value: "1", label: "Entrada" },
  { value: "2", label: "Saída" },
  { value: "3", label: "Interno" },
];

// ajuste para o código real de “pendente” no seu SAG
const STATUS_PENDENTE_DEFAULT = 1;

const formatDateBR = (d: Date) =>
  d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });

const parseNumber = (v: number | string | null | undefined): number | null => {
  if (v === null || v === undefined) return null;
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  const t = v.replace(/\./g, "").replace(",", ".");
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
};

const toMoney = (v: number | null, fractionDigits = 2) =>
  v == null ? "-" : v.toFixed(fractionDigits);

const toIntStr = (v: number | null) => (v == null ? "-" : String(Math.round(v)));

const OrdensAbertasPage: React.FC = () => {
  // filtros
  const [periodoInicio, setPeriodoInicio] = useState(
    new Date(new Date().getFullYear(), 0, 1).toISOString().slice(0, 10)
  );
  const [periodoFim, setPeriodoFim] = useState(new Date().toISOString().slice(0, 10));
  const [idTipoOperacao, setIdTipoOperacao] = useState<string>("");
  const [transportadora, setTransportadora] = useState<string>("");
  const [codigoOrdem, setCodigoOrdem] = useState<string>("");

  // dados
  const [rowsApi, setRowsApi] = useState<IRelatorioOrdemDTO[]>([]);
  const dadosIniciaisRef = useRef<IRelatorioOrdemDTO[] | null>(null);

  // selects
  const [tipoOpcoes] = useState<Option[]>(TIPO_OPCOES_FALLBACK);
  const [transportadoras, setTransportadoras] = useState<Option[]>([]);

  const carregarDados = async () => {
    try {
      const siteId = localStorage.getItem("SITE_ID");
      if (!siteId) {
        toast.warn("Defina/seleciona o site antes de carregar o relatório.");
        setRowsApi([]);
        return;
      }

      const params = {
        idcSite: siteId!,                       // localStorage -> string
        statusPendente: STATUS_PENDENTE_DEFAULT,
        ...(idTipoOperacao.trim() !== "" && { idTipoOperacao: idTipoOperacao.trim() }),
      };

      const { data } = await api.get<IRelatorioOrdemDTO[]>(
        "/Agendamento/relatorio/ordens-pendentes",
        { params }
      );

      setRowsApi(data ?? []);
      if (!dadosIniciaisRef.current) dadosIniciaisRef.current = data ?? [];

      // preenche opções de transportadora (distintas)
      const opts = Array.from(
        new Set(
          (data ?? [])
            .map(x => (x.proprietario ?? "").trim())
            .filter(s => s.length > 0)
        )
      ).map(s => ({ value: s, label: s }));
      setTransportadoras([{ value: "", label: "Todas" }, ...opts]);
    } catch (e) {
      console.error(e);
      toast.error("Erro ao carregar Ordens Abertas.");
    }
  };

  useEffect(() => {
    carregarDados();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Aplica filtros de período/transportadora/ordem no front
  const dadosFiltrados = useMemo(() => {
    const ini = periodoInicio || "";
    const fim = periodoFim || "";
    const norm = (s?: string | null) => (s ?? "").toLowerCase();

    return (rowsApi ?? []).filter(r => {
      // período
      const d = r.data ? new Date(r.data) : null;
      const iso = d ? d.toISOString().slice(0, 10) : "";
      const okIni = !ini || (iso && iso >= ini);
      const okFim = !fim || (iso && iso <= fim);

      // transportadora
      const okTrp = !transportadora || norm(r.proprietario).includes(norm(transportadora));

      // nº ordem
      const okOrd = !codigoOrdem || norm(r.numeroOrdem).includes(norm(codigoOrdem));

      return okIni && okFim && okTrp && okOrd;
    });
  }, [rowsApi, periodoInicio, periodoFim, transportadora, codigoOrdem]);

  // mapeia p/ visual
  const rowsView: IOrdemRowView[] = useMemo(() => {
    return dadosFiltrados.map(r => {
      const d = r.data ? new Date(r.data) : null;

      const qtd = parseNumber(r.quantidadeOrdemCarga);
      const peso = parseNumber(r.pesoCarga);
      const vol = parseNumber(r.numeroVolumeCarga);
      const val = parseNumber(r.valorCarga);

      return {
        data: d ? formatDateBR(d) : "",
        tipo: r.tipoOperacao ?? "",
        rota: r.rota ?? "",
        ordem: r.numeroOrdem ?? "",
        loteWms: r.loteWms == null ? "-" : String(r.loteWms),
        proprietario: r.transportadora ?? "",
        transportadora: r.proprietario ?? "",
        localPrevisto: r.localPrevisto ?? "",
        situacao: r.situacaoCarga ?? "",
        ceps: r.ceps ?? "",
        qtdCarga: toIntStr(qtd),
        pesoCarga: toMoney(peso),
        volumes: toIntStr(vol),
        valorCarga: toMoney(val),
        observacao: r.observacao ?? "",
      };
    });
  }, [dadosFiltrados]);

  const columns: Column<IOrdemRowView>[] = [
    { key: "data", label: "Data", sortable: true },
    { key: "tipo", label: "Tipo de Operação", sortable: true },
    { key: "rota", label: "Rota", sortable: true },
    { key: "ordem", label: "Nº Ordem", sortable: true },
    { key: "loteWms", label: "Lote WMS", sortable: true },
    { key: "proprietario", label: "Proprietário", sortable: true },
    { key: "transportadora", label: "Transportadora", sortable: true },
    { key: "localPrevisto", label: "Local Previsto", sortable: true },
    { key: "situacao", label: "Situação", sortable: true },
    { key: "ceps", label: "CEPs", sortable: false },
    { key: "qtdCarga", label: "Qtd Carga", sortable: true },
    { key: "pesoCarga", label: "Peso Carga", sortable: true },
    { key: "volumes", label: "Volumes", sortable: true },
    { key: "valorCarga", label: "Valor Carga", sortable: true },
    { key: "observacao", label: "Observação", sortable: false },
  ];

  const exportarExcel = () => {
    if (!rowsView.length) {
      toast.warning("Nenhum dado para exportar");
      return;
    }
    const ws = XLSX.utils.json_to_sheet(rowsView);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "OrdensAbertas");
    const buffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    saveAs(new Blob([buffer], { type: "application/octet-stream" }),
      `ordens_abertas_${new Date().toISOString().slice(0, 10)}.xlsx`
    );
  };

  const limparFiltros = () => {
    setPeriodoInicio(new Date(new Date().getFullYear(), 0, 1).toISOString().slice(0, 10));
    setPeriodoFim(new Date().toISOString().slice(0, 10));
    setIdTipoOperacao("");
    setTransportadora("");
    setCodigoOrdem("");
    if (dadosIniciaisRef.current) setRowsApi(dadosIniciaisRef.current);
    else carregarDados();
  };

  return (
    <Box sx={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      <Navbar />
      <Box sx={{ flex: 1, display: "flex", flexDirection: "column", height: "100vh", overflow: "hidden" }}>
        <PageHeader title="Ordens Abertas (Pendentes de Agendamento)" />
        <Box component="main" sx={{ flex: 1, display: "flex", flexDirection: "column", pt: 2, pb: { xs: 1, sm: 2, md: 2 }, px: { xs: 1, sm: 2, md: 2.5 }, overflow: "hidden" }}>
          <StyledPaper sx={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", m: 0 }}>
            {/* filtros */}
            <Box sx={{ flexShrink: 0, pb: 1.25, borderBottom: "1px solid #e0e0e0" }}>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: { xs: 1.5, sm: 2 }, alignItems: "center", justifyContent: "space-between" }}>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: { xs: 1, sm: 1.5 }, flex: "1 1 600px", minWidth: 0 }}>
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
                  <FormControl size="small" sx={{ minWidth: 260 }}>
                    <InputLabel id="trp-label">Transportadora</InputLabel>
                    <Select
                      labelId="trp-label"
                      value={transportadora}
                      label="Transportadora"
                      onChange={(e) => setTransportadora(String(e.target.value))}
                    >
                      {transportadoras.map(op => (
                        <MenuItem key={op.value} value={op.value}>{op.label}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <TextField
                    label="Nº Ordem"
                    placeholder="Ex.: 12345"
                    value={codigoOrdem}
                    onChange={(e) => setCodigoOrdem(e.target.value)}
                    size="small"
                  />
                </Box>

                <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", flex: "0 0 auto", alignSelf: { xs: "stretch", md: "center" } }}>
                  <Button variant="contained" onClick={limparFiltros}>Limpar</Button>
                  <Button variant="contained" onClick={() => carregarDados()}>Filtrar</Button>
                  <Button variant="contained" color="success" onClick={exportarExcel}>Exportar Excel</Button>
                </Box>
              </Box>
            </Box>

            {/* tabela */}
            <Box sx={{ flex: 1, overflow: "hidden" }}>
              <CustomTable<IOrdemRowView>
                columns={columns}
                data={rowsView}
                maxHeight="100%"
              />
            </Box>
          </StyledPaper>
        </Box>
      </Box>
    </Box>
  );
};

export default OrdensAbertasPage;