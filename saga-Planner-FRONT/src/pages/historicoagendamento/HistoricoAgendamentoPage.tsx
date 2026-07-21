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

export interface IHistoricoAgendamento {
  id?: string;
  data: string;
  codigoAgendamento: string;
  horario: string;
  tipo: string;
  transportadora: string;
  veiculo: string;
  motorista: string;
  tempoEspera: string;
  tempoOperacao: string;
  tempoTotal: string;
  movimentacoes?: string;
}

const HistoricoAgendamentoPage: React.FC = () => {
  const [dadosOriginais, setDadosOriginais] = useState<IHistoricoAgendamento[]>([]);
  const dadosIniciaisRef = useRef<IHistoricoAgendamento[] | null>(null);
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
  const [codigoInput, setCodigoInput] = useState("");
  const [codigo, setCodigo] = useState("");

  // helpers para formatação
  const safeParseDateTime = (s?: string | null) => {
    if (!s) return null;

    // Ajustes comuns: "2025-07-12 14:08:00" -> "2025-07-12T14:08:00"
    let str = s.trim();
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}/.test(str)) {
      str = str.replace(" ", "T");
    }

    // Se já estiver no formato dd/MM/yyyy (ex: "12/07/2025"), tentar parsear como BR:
    if (/^\d{2}\/\d{2}\/\d{4}/.test(str)) {
      const parts = str.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
      if (!parts) return null;
      const [, dd, mm, yyyy] = parts;
      const d = new Date(`${yyyy}-${mm}-${dd}T00:00:00`);
      if (isNaN(d.getTime())) return null;
      return d;
    }

    // tentativa direta com Date
    const d = new Date(str);
    if (isNaN(d.getTime())) return null;
    return d;
  };

  const formatDateBR = (d: Date) =>
    d.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });

  const formatTimeHM = (d: Date) =>
    d.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });

  // normalize + toOptions
  type Option = { value: string; label: string };
  const toOptions = (arr: Array<string | null | undefined>): Option[] => {
    const uniques = Array.from(
      new Set(
        arr
          .filter((v): v is string => !!v && v.trim().length > 0)
          .map((v) => v.trim())
      )
    );
    return uniques.map((v) => ({ value: v, label: v }));
  };

  const norm = (s?: string | null) => (s ?? "").trim().toLowerCase();

  // se "data" vier em dd/MM/yyyy, converte para YYYY-MM-DD para comparar com inputs date
  const brToIso = (s?: string) => {
    if (!s) return null;
    // já vier ISO?
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
    // dd/MM/yyyy
    const m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
    if (!m) return null;
    const [, dd, mm, yyyy] = m;
    return `${yyyy}-${mm}-${dd}`;
  };

  // carregarDados com formatação de data/hora
  const carregarDados = async () => {
    try {
      const siteId = localStorage.getItem("SITE_ID");
      if (!siteId) {
        toast.warn("Defina/seleciona o site antes de carregar o histórico.");
        setDadosOriginais([]);
        return;
      }

      const response = await api.get<IHistoricoAgendamento[]>("/Agendamento/historico", {
        params: {
          idsite: siteId,
          periodoInicio: periodoInicio || null,
          periodoFim: periodoFim || null,
          tipo: tipo || null,
          veiculo: veiculo || null,
          motorista: motorista || null,
          transportadora: transportadora || null,
        },
      });

      // Mapear e formatar data/hora aqui
      const formatted: IHistoricoAgendamento[] = (response.data || []).map((item) => {
        let dataFormatted = item.data ?? "";
        let horarioFormatted = item.horario ?? "";

        // Se o campo 'horario' vier como ISO completo ("2025-07-12T14:08:00"), parse e formata hora
        const dtFromHorario = safeParseDateTime(item.horario);
        if (dtFromHorario) {
          horarioFormatted = formatTimeHM(dtFromHorario);
          // se 'data' estiver vazia, extrai a data do 'horario'
          if (!dataFormatted || /^\s*$/.test(dataFormatted)) {
            dataFormatted = formatDateBR(dtFromHorario);
          }
        } else {
          // Caso 'horario' não tenha hora, mas 'data' traga T (ex: campo 'data' veio com datetime),
          const dtFromData = safeParseDateTime(item.data);
          if (dtFromData) {
            // se data tem tempo, extrai ambos
            horarioFormatted = formatTimeHM(dtFromData);
            dataFormatted = formatDateBR(dtFromData);
          } else {
            // Se ambos vierem no formato já dd/MM/yyyy ou outro, deixar como está
            // (poderíamos tentar parsear tb, mas já tentamos safeParseDateTime)
          }
        }

        return {
          ...item,
          data: dataFormatted,
          horario: horarioFormatted,
        };
      });

      setDadosOriginais(formatted);

      if (!dadosIniciaisRef.current) dadosIniciaisRef.current = formatted;
    } catch (error) {
      console.error(error);
      toast.error("Erro ao carregar os dados do histórico.");
    }
  };

  useEffect(() => {
    carregarDados();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // popula opções de filtros quando dadosOriginais mudar
  useEffect(() => {
    setTipos(toOptions(dadosOriginais.map(d => d.tipo)));
    setVeiculos(toOptions(dadosOriginais.map(d => d.veiculo)));
    setMotoristas(toOptions(dadosOriginais.map(d => d.motorista)));
    setTransportadoras(toOptions(dadosOriginais.map(d => d.transportadora)));
  }, [dadosOriginais]);

  const columns: Column<IHistoricoAgendamento>[] = [
    { key: "data", label: "Data", sortable: true },
    { key: "codigoAgendamento", label: "Código", sortable: true },
    { key: "horario", label: "Horário", sortable: true },
    { key: "tipo", label: "Tipo", sortable: true },
    { key: "transportadora", label: "Transportadora", sortable: true },
    { key: "veiculo", label: "Veículo", sortable: true },
    { key: "motorista", label: "Motorista", sortable: true },
    { key: "tempoEspera", label: "Tempo de Espera", sortable: true },
    { key: "tempoOperacao", label: "Tempo Carga/Descarga", sortable: true },
    { key: "tempoTotal", label: "Tempo Total", sortable: false },
    { key: "movimentacoes", label: "Movimentações", sortable: false },
  ];

  const exportarExcel = () => {
    const rows = dadosFiltrados; // em vez de 'dados'
    if (rows.length === 0) {
      toast.warning("Nenhum dado para exportar");
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook  = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Histórico");

    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const data = new Blob([excelBuffer], { type: "application/octet-stream" });
    saveAs(data, `historico_operacoes_${new Date().toISOString().slice(0,10)}.xlsx`);
  };

  const dadosFiltrados = useMemo(() => {
    return dadosOriginais.filter(r => {
      const okTipo   = !tipo          || norm(r.tipo)          === norm(tipo);
      const okVeic   = !veiculo       || norm(r.veiculo)       === norm(veiculo);
      const okMot    = !motorista     || norm(r.motorista)     === norm(motorista);
      const okTransp = !transportadora|| norm(r.transportadora)=== norm(transportadora);
      const okCodigo = !codigo        || norm(r.codigoAgendamento).includes(norm(codigo));

      // data local (opcional — se preferir, deixe a data só no backend e remova estes dois)
      const iso = brToIso(r.data);
      const okIni = !periodoInicio || (iso && iso >= periodoInicio);
      const okFim = !periodoFim    || (iso && iso <= periodoFim);

      return okTipo && okVeic && okMot && okTransp &&okCodigo && okIni && okFim;
    });
  }, [dadosOriginais, tipo, veiculo, motorista, transportadora, codigo, periodoInicio, periodoFim]);

  const limparFiltros = () => {
    setPeriodoInicio("");
    setPeriodoFim("");
    setTipo("");
    setVeiculo("");
    setMotorista("");
    setTransportadora("");
    setCodigoInput("");
    setCodigo("");

    if (dadosIniciaisRef.current) {
      setDadosOriginais(dadosIniciaisRef.current);
    } else {
      carregarDados();
    }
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
        <PageHeader title="Histórico de Operações" />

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
                  <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 200 } }}>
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

                  <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 200 } }}>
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

                  <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 200 } }}>
                    <InputLabel id="transportadora-label">Transportadora</InputLabel>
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

                  <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 200 } }}>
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
                <Button variant="contained" onClick={limparFiltros} sx={{ flexShrink: 0 }}>
                  Limpar
                </Button>
                <Button variant="contained" onClick={() => { setCodigo(codigoInput); carregarDados(); }} sx={{ flexShrink: 0 }}>
                  Filtrar
                </Button>
                <Button variant="contained" color="success" onClick={exportarExcel} sx={{ flexShrink: 0 }}>
                  Exportar Excel
                </Button>

                </Box>
              </Box>
            </Box>

            {/* Tabela */}
            <Box sx={{ flex: 1, overflow: "hidden" }}>
              <CustomTable<IHistoricoAgendamento>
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
export default HistoricoAgendamentoPage;
