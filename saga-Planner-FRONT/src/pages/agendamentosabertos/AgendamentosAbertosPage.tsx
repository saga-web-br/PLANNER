/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useEffect, useState } from "react";
import Navbar from "../../components/Navbar/Navbar";
import * as XLSX from "xlsx";
import { useMemo } from "react";
import { saveAs } from "file-saver";
import { useRef } from "react";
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
import { LogoCarregamento } from "../../components/LogoCarregamento/LogoCarregamento";
import StyledPaper from "../../components/StyledPaper";

export interface IRelatorioAbertos {
  id: string; 
  codagd: string | null;
  datagd: string | null;       // ISO string
  horario: string | null;
  nomtipope: string | null;
  nomtrp: string | null;
  nomrta: string | null;
  nommot: string | null;
  plavec: string | null;
  nomsitagd: string | null;
  obs: string | null;
  datchegada: string | null;
  datiniatd: string | null;
  idclotwms: number | null;
  nroord: string | null;
  numagp: string | null;
  qtdord_carga: number | null;
  nrovol_carga: number | null;
  peso_carga: number | null;
  valor_carga: number | null;
}
 
const AgendamentosAbertosPage: React.FC = () => {
  const [dadosOriginais, setDadosOriginais] = useState<IRelatorioAbertos[]>([]);
  const [periodoInicio, setPeriodoInicio] = useState("");
  const [periodoFim, setPeriodoFim] = useState("");
  const [tipo, setTipo] = useState(""); // valor selecionado
  const [tipos, setTipos] = useState<{ value: string; label: string }[]>([]); // lista de opções
  
  const [veiculo, setVeiculo] = useState("");
  const [veiculos, setVeiculos] = useState<{ value: string; label: string }[]>([]);
  
  const [motorista, setMotorista] = useState("");
  const [motoristas, setMotoristas] = useState<{ value: string; label: string }[]>([]);
  
  const [transportadora, setTransportadora] = useState("");
  const [transportadoras, setTransportadoras] = useState<{ value: string; label: string }[]>([]);

  const [situacao, setSituacao] = useState("");
  const [situacoes, setSituacoes] = useState<{ value: string; label: string }[]>([]);
  
  const [loading, setLoading] = useState(false);
  const dadosIniciaisRef = useRef<IRelatorioAbertos[] | null>(null);
  const [codigoInput, setCodigoInput] = useState("");
  const [codigo, setCodigo] = useState(""); // valor aplicado ao Filtrar

// Pode ficar no topo do arquivo
type Option = { value: string; label: string };

const toOptions = (arr: Array<string | null | undefined>): Option[] => {
  const uniques = Array.from(
    new Set(
      arr
        .filter((v): v is string => !!v && v.trim().length > 0) // remove null/undefined/vazios
        .map(v => v.trim())
    )
  );
  return uniques.map(v => ({ value: v, label: v }));
};

// Dentro do seu componente
useEffect(() => {
  setTipos(toOptions(dadosOriginais.map(d => d.nomtipope)));
  setVeiculos(toOptions(dadosOriginais.map(d => d.plavec)));
  setMotoristas(toOptions(dadosOriginais.map(d => d.nommot)));
  setTransportadoras(toOptions(dadosOriginais.map(d => d.nomtrp)));
  setSituacoes(toOptions(dadosOriginais.map(d => d.nomsitagd)))
}, [dadosOriginais]);

const carregarDados = async () => {
  setLoading(true);
  try {
    const siteId = Number(localStorage.getItem("SITE_ID"));

    if (!siteId) {
      toast.warn("Selecione/defina um site antes de carregar o relatório.");
      setDadosOriginais([]);
      return;
    }

    const params: { idcSite: number; data?: string } = { idcSite: siteId };
    if (periodoInicio) params.data = periodoInicio;

    const resp = await api.get<IRelatorioAbertos[]>("/Agendamento/relatorio/abertos", { params });

    const withId = resp.data
      .filter((x): x is IRelatorioAbertos => !!x)
      .map((r, i) => ({ ...r, id: r.codagd ?? `${i}-${r.datagd ?? ""}` }));

    setDadosOriginais(withId);
    if (!dadosIniciaisRef.current) dadosIniciaisRef.current = withId;
  } catch (e) {
    console.error(e);
    toast.error("Erro ao carregar os dados de abertos.");
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  carregarDados();
}, []);

const norm = (s?: string | null) => (s ?? "").trim().toLowerCase();

const dadosFiltrados = useMemo(() => {
  return dadosOriginais.filter(r => {
    // filtros por selects (igualdade exata, case-insensitive)
    const okTipo          = !tipo          || norm(r.nomtipope) === norm(tipo);
    const okVeiculo       = !veiculo       || norm(r.plavec)    === norm(veiculo);
    const okMotorista     = !motorista     || norm(r.nommot)    === norm(motorista);
    const okTransp        = !transportadora|| norm(r.nomtrp)    === norm(transportadora);
    const okSituacao   = !situacao   || norm(r.nomsitagd) === norm(situacao);
    const okCodigo    = !codigo        || norm(r.codagd).includes(norm(codigo));


    // filtros de data no front (opcional; se o back já filtra pela "data", pode deixar só um)
    const okInicio = !periodoInicio || (r.datagd && r.datagd.slice(0,10) >= periodoInicio);
    const okFim    = !periodoFim    || (r.datagd && r.datagd.slice(0,10) <= periodoFim);

    return okTipo && okVeiculo && okMotorista && okTransp && okSituacao &&okCodigo && okInicio && okFim;
  });
}, [dadosOriginais, tipo, veiculo, motorista, transportadora, situacao, codigo, periodoInicio, periodoFim]);
  
const columns: Column<IRelatorioAbertos>[] = [
  { key: "datagd",    label: "Data",          sortable: true, /* opcional: */ render: v => v ? new Date(v).toLocaleDateString("pt-BR") : "" },
  { key: "codagd",    label: "Código",        sortable: true },
  { key: "horario",   label: "Horário",       sortable: true },
  { key: "nomtipope", label: "Tipo",          sortable: true },
  { key: "nomtrp",    label: "Transportadora",sortable: true },
  { key: "plavec",    label: "Veículo",       sortable: true },
  { key: "nommot",    label: "Motorista",     sortable: true },
  { key: "nomsitagd", label: "Situação",      sortable: true },
  { key: "nomrta",    label: "Rota",          sortable: true },
  { key: "obs",       label: "Observação",    sortable: false },
  { key: "nroord",    label: "Nº Ordem",      sortable: true },
  { key: "numagp",    label: "AGP",           sortable: true },
  { key: "qtdord_carga", label: "Qtd Ord",    sortable: true },
  { key: "nrovol_carga", label: "Volumes",    sortable: true },
  { key: "peso_carga",   label: "Peso",       sortable: true },
  { key: "valor_carga",  label: "Valor",      sortable: true },
];


const exportarExcel = () => {
  const rows = dadosFiltrados; // exportar o que está na tela
  if (rows.length === 0) {
    toast.warning("Nenhum dado para exportar");
    return;
  }

  const mapped = rows.map(r => ({
    "Data": r.datagd ? new Date(r.datagd).toLocaleDateString("pt-BR") : "",
    "Código": r.codagd ?? "",
    "Horário": r.horario ?? "",
    "Tipo": r.nomtipope ?? "",
    "Transportadora": r.nomtrp ?? "",
    "Veículo": r.plavec ?? "",
    "Motorista": r.nommot ?? "",
    "Situação": r.nomsitagd ?? "",
    "Rota": r.nomrta ?? "",
    "Observação": r.obs ?? "",
    "Nº Ordem": r.nroord ?? "",
    "AGP": r.numagp ?? "",
    "Qtd Ord": r.qtdord_carga ?? "",
    "Volumes": r.nrovol_carga ?? "",
    "Peso": r.peso_carga ?? "",
    "Valor": r.valor_carga ?? "",
  }));

  const ws = XLSX.utils.json_to_sheet(mapped);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Agendamentos Abertos");

  const buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  saveAs(new Blob([buf], { type: "application/octet-stream" }),
         `agendamentos_abertos_${new Date().toISOString().slice(0,10)}.xlsx`);
};

const limparFiltros = () => {
  // zera filtros
  setPeriodoInicio("");
  setPeriodoFim("");
  setTipo("");
  setVeiculo("");
  setMotorista("");
  setTransportadora("");
  setSituacao("");
  setCodigoInput("");
  setCodigo("");

  // restaura o dataset inicial (e, por consequência, as opções dos selects)
  if (dadosIniciaisRef.current) {
    setDadosOriginais(dadosIniciaisRef.current);
  } else {
    // fallback: se por algum motivo ainda não tiver snapshot
    carregarDados();
  }

};
if (loading) {
  return <LogoCarregamento />;
}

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
      <PageHeader title="Agendamentos em Aberto" />

      {/* Área principal */}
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
        {/* Card filtros + tabela */}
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
              {/* Grupo de filtros */}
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
                <TextField
                  label="Código"
                  placeholder="Ex.: 123 ou ABC"
                  value={codigoInput}
                  onChange={(e) => setCodigoInput(e.target.value)}
                  size="small"
                />
                <FormControl
                  size="small"
                  sx={{ minWidth: { xs: "100%", sm: 200 } }}
                >
                  <InputLabel id="tipo-label">Tipo</InputLabel>
                  <Select
                    labelId="tipo-label"
                    value={tipo}
                    onChange={(e) => setTipo(e.target.value)}
                    label="Tipo"
                  >
                    <MenuItem value="">Todos</MenuItem>
                    {tipos.map((v) => (
                      <MenuItem key={v.value} value={v.value}>
                        {v.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <FormControl
                  size="small"
                  sx={{ minWidth: { xs: "100%", sm: 200 } }}
                >
                  <InputLabel id="veiculo-label">Veículo</InputLabel>
                  <Select
                    labelId="veiculo-label"
                    value={veiculo}
                    onChange={(e) => setVeiculo(e.target.value)}
                    label="Veículo"
                  >
                    <MenuItem value="">Todos</MenuItem>
                    {veiculos.map((v) => (
                      <MenuItem key={v.value} value={v.value}>
                        {v.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <FormControl
                  size="small"
                  sx={{ minWidth: { xs: "100%", sm: 200 } }}
                >
                  <InputLabel id="transportadora-label">
                    Transportadora
                  </InputLabel>
                  <Select
                    labelId="transportadora-label"
                    value={transportadora}
                    onChange={(e) => setTransportadora(e.target.value)}
                    label="Transportadora"
                  >
                    <MenuItem value="">Todas</MenuItem>
                    {transportadoras.map((v) => (
                      <MenuItem key={v.value} value={v.value}>
                        {v.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <FormControl
                  size="small"
                  sx={{ minWidth: { xs: "100%", sm: 200 } }}
                >
                  <InputLabel id="motorista-label">Motorista</InputLabel>
                  <Select
                    labelId="motorista-label"
                    value={motorista}
                    onChange={(e) => setMotorista(e.target.value)}
                    label="Motorista"
                  >
                    <MenuItem value="">Todos</MenuItem>
                    {motoristas.map((v) => (
                      <MenuItem key={v.value} value={v.value}>
                        {v.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 200 } }}>
                  <InputLabel id="situacao-label">Situação</InputLabel>
                  <Select
                    labelId="situacao-label"
                    value={situacao}
                    onChange={(e) => setSituacao(e.target.value)}
                    label="Situação"
                  >
                    <MenuItem value="">Todas</MenuItem>
                    {situacoes.map((v) => (
                      <MenuItem key={v.value} value={v.value}>
                        {v.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                </Box>
              {/* Grupo de botões */}
              <Box
                sx={{
                  display: "flex",
                  gap: 1,
                  flexWrap: "wrap",
                  flex: "0 0 auto",
                  alignSelf: { xs: "stretch", md: "center" },
                }}
              >
                <Button
                  variant="contained"
                  onClick={limparFiltros}
                  sx={{ flexShrink: 0 }}
                >
                  Limpar
                </Button>
                <Button
                  variant="contained"
                  onClick={() => { setCodigo(codigoInput); carregarDados(); }}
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
          <Box sx={{ flex: 1, overflow: "hidden" }}>
              <CustomTable<IRelatorioAbertos>
                columns={columns}
                data={dadosFiltrados}
                maxHeight="100%"
              />
          </Box>
        </StyledPaper>
      </Box>
    </Box>
  </Box>
);

} 
export default AgendamentosAbertosPage;