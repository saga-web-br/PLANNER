/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import {
  Box,
  TextField,
  Button,
  Card,
  CardContent,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Select,
  MenuItem,
  useTheme,
  LinearProgress,
  Pagination,
  Input,
  FormControl,
  InputLabel,
  Paper,
} from "@mui/material";
import Navbar from "../../components/Navbar/Navbar";
import { PageHeader } from "../../components/PageHeader";
import StyledPaper from "../../components/StyledPaper";
import { toast } from "react-toastify";
import api from "../../services/api";
import { ILocal, ITipoLocalPortaria } from "../../interfaces/local";
import { t } from "i18next";
import { AgendamentoPortariaDTO } from "../../interfaces/agendamento";
import { situacaoTexto, TipoCarga } from "../../enums/enums";
import { Column, CustomTable } from "../../components/Table/GenericTable";
import { ITransportadora } from "../../interfaces/veiculo";
import { idEmpresa } from "../../services/globals";
import { formatarIdentificacao } from "../totem/Globals";
import React from "react";

// Interface para os horários da agenda
interface HorarioAgenda {
  hora: string;
  periodo: "manha" | "tarde" | "noite";
  agendamentos: AgendamentoPortariaDTO[];
}

export default function PortariaPage() {
  const theme = useTheme();
  const [filtroSituacao, setFiltroSituacao] = useState<number | "">("");
  const [idcAgendamentoSelecionado, setIdcAgendamentoSelecionado] = useState<
    number | ""
  >("");
  const [dataInicio, setDataInicio] = useState<string>("");
  const [dataFim, setDataFim] = useState<string>("");
  const [search, setSearch] = useState("");
  const [agendamentos, setAgendamentos] = useState<AgendamentoPortariaDTO[]>(
    []
  );
  const [transportadoras, setTransportadoras] = useState<ITransportadora[]>([]);
  const [linhaSelecionada, setLinhaSelecionada] =
    useState<AgendamentoPortariaDTO | null>(null);
  const [agendamentoModal, setAgendamentoModal] = useState<boolean>(false);

  const [tipoLocalSelecionado, setTipoLocalSelecionado] = useState<number>();
  const [locais, setLocais] = useState<ILocal[]>([]);
  const [dadosLocaisSelecionado, setDadosLocaisSelecionado] = useState<
    ILocal[]
  >([]);
  const [idLocalSelecionado, setIdLocalSelecionado] = useState<number>();
  const [tipoLocais, setTipoLocais] = useState<ITipoLocalPortaria[]>([]);
  const [page, setPage] = useState(1);
  const itemsPerPageLocais = 4;
  const [idcTransportadoraSelecionado, setIdcTransportadoraSelecionado] =
    useState<number>();
  const siteID = localStorage.getItem("SITE_ID");
  const [filtroData, setFiltroData] = useState<"hoje" | "atrasados" | "todos">(
    "todos"
  );
  const [filtroOperacao, setFiltroOperacao] = useState<"carga" | "descarga">(
    "carga"
  );
  const [orderBy, setOrderBy] = useState<keyof AgendamentoPortariaDTO | null>(
    null
  );
  const [orderAsc, setOrderAsc] = useState(true);
  const [agendaHorarios, setAgendaHorarios] = useState<HorarioAgenda[]>([]);

  // Função para gerar os horários da agenda (de meia em meia hora)
  const gerarHorariosAgenda = () => {
    const horarios: HorarioAgenda[] = [];
    
    // Horários da manhã: 06:00 às 11:30
    for (let hora = 6; hora <= 11; hora++) {
      horarios.push({
        hora: `${hora.toString().padStart(2, '0')}:00`,
        periodo: "manha",
        agendamentos: []
      });
      if (hora < 11) {
        horarios.push({
          hora: `${hora.toString().padStart(2, '0')}:30`,
          periodo: "manha",
          agendamentos: []
        });
      }
    }
    
    // Horários da tarde: 12:00 às 17:30
    for (let hora = 12; hora <= 17; hora++) {
      horarios.push({
        hora: `${hora.toString().padStart(2, '0')}:00`,
        periodo: "tarde",
        agendamentos: []
      });
      if (hora < 17) {
        horarios.push({
          hora: `${hora.toString().padStart(2, '0')}:30`,
          periodo: "tarde",
          agendamentos: []
        });
      }
    }
    
    // Horários da noite: 18:00 às 22:00
    for (let hora = 18; hora <= 22; hora++) {
      horarios.push({
        hora: `${hora.toString().padStart(2, '0')}:00`,
        periodo: "noite",
        agendamentos: []
      });
      if (hora < 22) {
        horarios.push({
          hora: `${hora.toString().padStart(2, '0')}:30`,
          periodo: "noite",
          agendamentos: []
        });
      }
    }
    
    return horarios;
  };

  // Função para agrupar agendamentos por horário
  const agruparAgendamentosPorHorario = (agendamentos: AgendamentoPortariaDTO[]) => {
    const horarios = gerarHorariosAgenda();
    
    agendamentos.forEach(agendamento => {
      if (!agendamento.data) return;
      
      const dataAgendamento = new Date(agendamento.data);
      const horaAgendamento = dataAgendamento.getHours().toString().padStart(2, '0');
      const minutosAgendamento = dataAgendamento.getMinutes().toString().padStart(2, '0');
      
      // Encontrar o slot de horário mais próximo (arredondando para baixo)
      const horarioEncontrado = horarios.find(horario => {
        const [slotHora, slotMinuto] = horario.hora.split(':').map(Number);
        const slotTotalMinutos = slotHora * 60 + slotMinuto;
        const agendamentoTotalMinutos = parseInt(horaAgendamento) * 60 + parseInt(minutosAgendamento);
        
        return agendamentoTotalMinutos >= slotTotalMinutos && 
               agendamentoTotalMinutos < slotTotalMinutos + 30;
      });
      
      if (horarioEncontrado) {
        horarioEncontrado.agendamentos.push(agendamento);
      }
    });
    
    return horarios;
  };

  const toLocalStart = (s?: string | null) => {
    if (!s) return null;
    const [y, m, d] = s.split("-").map(Number);
    return new Date(y, m - 1, d, 0, 0, 0, 0);
  };
  const toLocalEnd = (s?: string | null) => {
    if (!s) return null;
    const [y, m, d] = s.split("-").map(Number);
    return new Date(y, m - 1, d, 23, 59, 59, 999);
  };

  const resultadosFiltrados = agendamentos
    .filter((ag) => {
      // filtro "hoje" / "atrasados"
      const agDate = new Date(ag.data);
      const hoje = new Date();
      hoje.setHours(0, 0, 0, 0);

      if (filtroData === "hoje") {
        const amanha = new Date(hoje.getTime() + 24 * 60 * 60 * 1000);
        return agDate >= hoje && agDate < amanha;
      }
      if (filtroData === "atrasados") {
        return agDate < hoje && ag.situacao !== 3 && ag.situacao !== 6;
      }
      return true;
    })
    .filter((ag) => {
      // 🔹 intervalo de datas (local)
      const inicio = toLocalStart(dataInicio);
      const fim = toLocalEnd(dataFim);
      const agDate = new Date(ag.data);

      if (inicio && agDate < inicio) return false;
      if (fim && agDate > fim) return false;
      return true;
    })
    .filter((ag) => {
      if (!filtroSituacao && filtroSituacao !== 0) {
        return ag.situacao !== 3 && ag.situacao !== 5 && ag.situacao !== 6;
      }
      return ag.situacao === filtroSituacao;
    })
    .filter((ag) => {
      // busca dinâmica
      if (!search) return true;
      const q = search.toLowerCase();
      return (
        ag.placaVeiculo?.toLowerCase().includes(q) ||
        ag.carteiraHabilitacao?.toLowerCase().includes(q)
      );
    })
    .filter((ag) => {
      // 🔹 filtro por transportadora
      if (!idcTransportadoraSelecionado) return true;
      return ag.idcTransportadora === idcTransportadoraSelecionado;
    })
    .filter((ag) => {
      // 🔹 filtro por agendamento
      if (!idcAgendamentoSelecionado) return true;
      return ag.idcAgendamento === idcAgendamentoSelecionado;
    })
    .filter(
      (ag) =>
        (filtroOperacao === "carga" && ag.tipoPedido === TipoCarga.Carga) ||
        (filtroOperacao === "descarga" && ag.tipoPedido === TipoCarga.Descarga)
    );

  const totalPages = Math.ceil(tipoLocais.length / itemsPerPageLocais);
  const locaisPaginados = tipoLocais.slice(
    (page - 1) * itemsPerPageLocais,
    page * itemsPerPageLocais
  );

  const handleSortRequest = (property: keyof AgendamentoPortariaDTO) => {
    if (orderBy === property) {
      // se já estava ordenando por essa coluna, inverte
      setOrderAsc(!orderAsc);
    } else {
      // se é outra coluna, começa ascendente
      setOrderBy(property);
      setOrderAsc(true);
    }
  };

  const sortedData = React.useMemo(() => {
    if (!orderBy) return resultadosFiltrados;
    return [...resultadosFiltrados].sort((a, b) => {
      const aValue = a[orderBy];
      const bValue = b[orderBy];

      if (aValue == null) return 1;
      if (bValue == null) return -1;

      if (typeof aValue === "string" && typeof bValue === "string") {
        return orderAsc
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      if (typeof aValue === "number" && typeof bValue === "number") {
        return orderAsc ? aValue - bValue : bValue - aValue;
      }

      if (typeof aValue === "string" && typeof bValue === "string") {
        const dateA = new Date(aValue);
        const dateB = new Date(bValue);
        if (!isNaN(dateA.getTime()) && !isNaN(dateB.getTime())) {
          // se forem datas válidas, compara como data
          return orderAsc
            ? dateA.getTime() - dateB.getTime()
            : dateB.getTime() - dateA.getTime();
        }
        // senão compara como string normal
        return orderAsc
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }
      return 0;
    });
  }, [resultadosFiltrados, orderBy, orderAsc]);

  const listarLocais = async () => {
    try {
      const response = await api.get("/Locais/listar-locais", {
        params: { idcSite: siteID },
      });
      setLocais(response.data);
    } catch (error) {
      console.error("Erro ao carregar locais:", error);
      toast.error(t("tela_locais.page.mensagens.erro_carregar"));
    }
  };

  const listarTipoLocais = async () => {
    const response = await api.get("/Locais/locais-disponiveis", {
      params: { idcSite: siteID },
    });
    setTipoLocais(response.data);
  };

  const listarTransportadora = async () => {
    const response = await api.get("/transportadora", {
      params: { idcEmpresa: idEmpresa },
    });
    setTransportadoras(response.data);
  };

  const listarAgendamentos = async () => {
    const response = await api.get("/agendamento/agendamento-portaria", {
      params: { idcSite: siteID },
    });
    const responseFiltrado = response.data.filter(
      (agendamento: any) =>
        (filtroOperacao === "carga" &&
          agendamento.tipoPedido === TipoCarga.Carga) ||
        (filtroOperacao === "descarga" &&
          agendamento.tipoPedido === TipoCarga.Descarga)
    );
    console.log(responseFiltrado);
    setAgendamentos(responseFiltrado);
  };

  const listarTipoLocaisPorNome = async (idcTipoLocal: number) => {
    const response = await api.get("/Locais/locais-por-id-tipo", {
      params: { idcTipoLocal, idcSite: siteID },
    });
    setDadosLocaisSelecionado(response.data);
  };

  const handleCheckIn = async () => {
    if (!linhaSelecionada) return;
    console.log(dadosLocaisSelecionado);
    try {
      if (
        dadosLocaisSelecionado[0].nomeLocal.includes("Box") ||
        dadosLocaisSelecionado[0].nomeLocal.includes("Doca")
      ) {
        associarLocalBox(idLocalSelecionado, linhaSelecionada.idcAgendamento);
      } else {
        await api.post(
          `/Agendamento/AssociarLocal`,
          {
            IdcAgendamento: linhaSelecionada.idcAgendamento,
            IdcLocal: idLocalSelecionado,
          }
        );
        listarAgendamentos();
        listarLocais();
        listarTipoLocais();

        if (tipoLocalSelecionado !== undefined) {
          listarTipoLocaisPorNome(tipoLocalSelecionado);
        }

        setLinhaSelecionada(null);
        setAgendamentoModal(false);
        toast.success(`Check-in realizado com sucesso!`);
      }
    } catch (error) {
      toast.error(
        "Erro ao confirmar check-in. Tente novamente ou contate o suporte."
      );
      console.error("Check-in error:", error);
    }
  };

  const associarLocalBox = async (
    idLocal: number | undefined,
    idAgendamento: number
  ) => {
    try {
      await api.post(`/Agendamento/AssociarLocal`, {
        IdcLocal: idLocal,
        IdcAgendamento: idAgendamento,
      });
      listarAgendamentos();
      listarLocais();
      listarTipoLocais();

      if (tipoLocalSelecionado !== undefined) {
        listarTipoLocaisPorNome(tipoLocalSelecionado);
      }

      setLinhaSelecionada(null);
      setAgendamentoModal(false);
      toast.success("Agendamento associado ao box com sucesso!");
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || error.message || "Erro ao associar.";
      toast.error(errorMessage);
    }
  };

  useEffect(() => {
    listarAgendamentos();
    listarLocais();
    listarTransportadora();
    listarTipoLocais();
  }, []);

  useEffect(() => {
    listarAgendamentos();
  }, [filtroOperacao])

  useEffect(() => {
    if (tipoLocalSelecionado !== undefined) {
      listarTipoLocaisPorNome(tipoLocalSelecionado);
    }
  }, []);

  useEffect(() => {
    if (locais.length > 0 && tipoLocalSelecionado === undefined) {
      setTipoLocalSelecionado(locais[0].idcTipoLocal);
    }
  }, [locais]);

  // Atualizar agenda quando os agendamentos mudarem
  useEffect(() => {
    if (agendamentos.length > 0) {
      const horariosComAgendamentos = agruparAgendamentosPorHorario(agendamentos);
      setAgendaHorarios(horariosComAgendamentos);
    } else {
      setAgendaHorarios(gerarHorariosAgenda());
    }
  }, []);

  const colunasAgendamento: Column<AgendamentoPortariaDTO>[] = [
    {
      key: "codigoAgendamento",
      label: "Agendamento",
      minWidth: 150,
      sortable: true,
      render: (_, row) => row.codigoAgendamento || "-",
    },
    {
      key: "nomeMotorista",
      label: "Motorista",
      minWidth: 150,
      sortable: true,
      render: (_, row) => row.nomeMotorista || "-",
    },
    {
      key: "carteiraHabilitacao",
      label: "CNH",
      minWidth: 120,
      sortable: true,
      render: (_, row) => row.carteiraHabilitacao || "-",
    },
    {
      key: "placaVeiculo",
      label: "Placa",
      minWidth: 100,
      sortable: true,
      render: (_, row) => row.placaVeiculo || "-",
    },
    {
      key: "data",
      label: "Data",
      minWidth: 160,
      sortable: true,
      render: (_, row) => {
        const valor = row.dataChegada || row.data;
        return valor
          ? new Date(valor).toLocaleString("pt-BR", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })
          : "-";
      },
    },
    {
      key: "nomeModeloVeiculo",
      label: "Modelo",
      sortable: true,
      minWidth: 100,
      render: (_, row) => row.nomeModeloVeiculo || "-",
    },
    {
      key: "tipoPedido",
      label: "Tipo",
      minWidth: 100,
      sortable: true,
      render: (value) => (value === TipoCarga.Carga ? "Carga" : "Descarga"),
    },
    {
      key: "situacao",
      label: "Situação",
      sortable: true,
      minWidth: 140,
      render: (value) => situacaoTexto(value as number),
    },
    {
      key: "nomeLocal",
      label: "Local",
      sortable: true,
      minWidth: 100,
      render: (_, row) => row.nomeLocal || "-",
    },
    {
      key: "nomeTransportadora",
      label: "Transportadora",
      sortable: true,
      minWidth: 100,
      render: (_, row) => row.nomeTransportadora || "-",
    },
  ];

  // Função auxiliar para obter a cor baseada na situação
  const getCorSituacao = (situacao: number) => {
    switch (situacao) {
      case 1: // Agendado
        return "#e3f2fd";
      case 2: // Em andamento
        return "#fff3e0";
      case 3: // Concluído
        return "#e8f5e8";
      case 4: // Cancelado
        return "#ffebee";
      case 5: // Em espera
        return "#fff8e1";
      case 6: // Check-in realizado
        return "#e8f5e8";
      default:
        return "#f5f5f5";
    }
  };

  // Componente individual para cada horário na agenda
  const HorarioAgendaItem = ({ horario }: { horario: HorarioAgenda }) => (
    <Box
      sx={{
        mb: 1,
        p: 1,
        backgroundColor: "white",
        borderRadius: 1,
        border: "1px solid #e0e0e0",
        "&:hover": {
          backgroundColor: "#f5f5f5",
        },
      }}
    >
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 0.5 }}>
        <Typography variant="body2" fontWeight="bold" color="text.primary">
          {horario.hora}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {horario.agendamentos.length} agend.
        </Typography>
      </Box>
      
      {horario.agendamentos.length > 0 ? (
        <Box sx={{ maxHeight: 120, overflow: "auto" }}>
          {horario.agendamentos.map((agendamento, idx) => (
            <Box
              key={idx}
              sx={{
                p: 0.5,
                mb: 0.5,
                backgroundColor: getCorSituacao(agendamento.situacao),
                borderRadius: 0.5,
                cursor: "pointer",
                "&:hover": {
                  opacity: 0.8,
                },
              }}
              onClick={() => {
                setLinhaSelecionada(agendamento);
                setAgendamentoModal(true);
              }}
            >
              <Typography variant="caption" fontWeight="bold" display="block">
                {agendamento.placaVeiculo}
              </Typography>
              <Typography variant="caption" display="block">
                {agendamento.nomeMotorista}
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                {situacaoTexto(agendamento.situacao)}
              </Typography>
            </Box>
          ))}
        </Box>
      ) : (
        <Typography variant="caption" color="text.secondary" fontStyle="italic">
          Sem agendamentos
        </Typography>
      )}
    </Box>
  );

  return (
    <Box sx={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      <Navbar />
      
      {/* Container principal com layout flex */}
      <Box sx={{ 
        display: 'flex', 
        flexDirection: 'column',
        flex: 1,
        height: '100vh',
        overflow: 'hidden'
      }}>
        {/* Header fixo */}
        <Box sx={{ flexShrink: 0 }}>
          <PageHeader title="Tela de Portaria" />
        </Box>

        {/* Conteúdo principal com sidebar */}
        <Box sx={{ 
          display: 'flex', 
          flex: 1, 
          overflow: 'hidden',
          gap: 2,
          p: 2,
          pt: 0
        }}>
          {/* Conteúdo principal - esquerda */}
          <Box sx={{ 
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            minWidth: 0 // Permite que o conteúdo principal shrink corretamente
          }}>
            <StyledPaper
              sx={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                overflow: "hidden",
                margin: 1,
                marginTop: 2
              }}
            >
              <Box
                sx={{
                  mt: -2,
                  mb: 2,
                  borderBottom: "1px solid #e0e0e0",
                  pb: 2,
                }}
              >
                <Typography
                  variant="h6"
                  mb={2}
                  sx={{
                    fontWeight: "bold",
                    fontSize: "1.3rem",
                    background: "linear-gradient(90deg, #1976d2, #42a5f5)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    display: "inline-block",
                    position: "relative",
                    "&::after": {
                      content: '""',
                      display: "block",
                      width: "40%",
                      height: "3px",
                      background: "linear-gradient(90deg, #1976d2, #42a5f5)",
                      borderRadius: "2px",
                      marginTop: "4px",
                    },
                  }}
                >
                  Locais disponíveis
                </Typography>

                <Box
                  sx={{
                    display: "flex",
                    gap: 2,
                    flexWrap: "wrap",
                  }}
                >
                  {locaisPaginados.map((tipoLocais) => {
                    const capacidade = tipoLocais.quantidadeMaximaVeiculos ?? 0;
                    const ocupados = tipoLocais.quantidadeTotalVeiculos ?? 0;
                    const cheio = ocupados >= capacidade;
                    const percent =
                      capacidade > 0 ? (ocupados / capacidade) * 100 : 0;

                    return (
                      <Card
                        key={tipoLocais.idcTipoLocal}
                        sx={{
                          width: 170,
                          height: 90,
                          border:
                            tipoLocalSelecionado ===
                            Number(tipoLocais.idcTipoLocal)
                              ? "2px solid #1976d2"
                              : cheio
                              ? "2px solid #d32f2f"
                              : "1px solid #ccc",
                          cursor: cheio ? "not-allowed" : "pointer",
                          opacity: cheio ? 0.6 : 1,
                          backgroundColor:
                            tipoLocalSelecionado ===
                            Number(tipoLocais.idcTipoLocal)
                              ? "#E3F2FD"
                              : "#F9F9F9", 
                          transition: "all 0.3s ease",
                          "&:hover": {
                            backgroundColor: cheio ? "#F9F9F9" : "#F1F8E9",
                          },
                        }}
                        onClick={() =>
                          setTipoLocalSelecionado(tipoLocais.idcTipoLocal)
                        }
                      >
                        <CardContent>
                          <Typography variant="subtitle1" fontWeight="bold">
                            {tipoLocais.nomeTipoLocal}
                          </Typography>

                          <Box sx={{ mt: 1 }}>
                            <LinearProgress
                              variant="determinate"
                              value={percent}
                              color={cheio ? "error" : "success"}
                            />
                            <Typography
                              variant="caption"
                              fontSize={15}
                              fontWeight={"bold"}
                            >
                              {ocupados}/{capacidade} ocupados
                            </Typography>
                          </Box>
                        </CardContent>
                      </Card>
                    );
                  })}
                </Box>

                {/* Paginação */}
                {totalPages > 1 && (
                  <Box
                    sx={{ display: "flex", justifyContent: "flex-end", mt: 2 }}
                  >
                    <Pagination
                      count={totalPages}
                      page={page}
                      onChange={(_, value) => setPage(value)}
                      color="primary"
                    />
                  </Box>
                )}
              </Box>

              <Box display="flex" gap={1} mb={1} mt={1} alignItems="center">
                <TextField
                  label="Digite a CNH ou Placa"
                  variant="outlined"
                  size="small"
                  sx={{ width: 200 }}
                  value={search}
                  onChange={(e) =>
                    setSearch(formatarIdentificacao(e.target.value))
                  }
                />
                <Input
                  type="date"
                  value={dataInicio}
                  onChange={(e) => setDataInicio(e.target.value)}
                />
                <Input
                  type="date"
                  value={dataFim}
                  onChange={(e) => setDataFim(e.target.value)}
                />

                <Button
                  size="small"
                  variant={filtroData === "hoje" ? "contained" : "outlined"}
                  onClick={() => setFiltroData("hoje")}
                >
                  Hoje
                </Button>
                <Button
                  size="small"
                  variant={filtroData === "atrasados" ? "contained" : "outlined"}
                  onClick={() => setFiltroData("atrasados")}
                >
                  Atrasados
                </Button>
                <Button
                  size="small"
                  variant={filtroData === "todos" ? "contained" : "outlined"}
                  onClick={() => setFiltroData("todos")}
                >
                  Todos
                </Button>
              </Box>

              <Box
                display="flex"
                gap={2}
                style={{ marginTop: 10, marginBottom: 15 }}
              >
                <Button
                  size="small"
                  style={{ height: 25 }}
                  color="success"
                  variant={filtroOperacao === "carga" ? "contained" : "outlined"}
                  onClick={() => setFiltroOperacao("carga")}
                >
                  Carga
                </Button>
                <Button
                  style={{ height: 25 }}
                  size="small"
                  color="error"
                  variant={
                    filtroOperacao === "descarga" ? "contained" : "outlined"
                  }
                  onClick={() => setFiltroOperacao("descarga")}
                >
                  Descarga
                </Button>
                <FormControl
                  sx={{ minWidth: 250, flexGrow: 1, maxWidth: 300, height: 25 }}
                >
                  <InputLabel id="select-tipo-label" style={{ marginTop: -14 }}>
                    Agendamentos
                  </InputLabel>
                  <Select
                    labelId="select-tipo-label"
                    value={idcAgendamentoSelecionado}
                    label={t("tela_modelo_veiculo.selecioneTipo")}
                    style={{ height: 25 }}
                    onChange={(e) =>
                      setIdcAgendamentoSelecionado(e.target.value as number)
                    }
                  >
                    <MenuItem value="" style={{ height: 25 }}>
                      <em>Todos</em>
                    </MenuItem>
                    {sortedData.map((agendamento) => (
                      <MenuItem
                        key={agendamento.idcAgendamento}
                        value={agendamento.idcAgendamento}
                      >
                        {agendamento.codigoAgendamento}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <FormControl
                  sx={{ minWidth: 250, flexGrow: 1, maxWidth: 300, height: 25 }}
                >
                  <InputLabel id="select-tipo-label" style={{ marginTop: -14 }}>
                    Transportadora
                  </InputLabel>
                  <Select
                    labelId="select-tipo-label"
                    value={idcTransportadoraSelecionado}
                    label={t("tela_modelo_veiculo.selecioneTipo")}
                    style={{ height: 25 }}
                    onChange={(e) =>
                      setIdcTransportadoraSelecionado(
                        e.target.value as number | undefined
                      )
                    }
                  >
                    <MenuItem value="" style={{ height: 25 }}>
                      <em>Todas</em>
                    </MenuItem>
                    {transportadoras.map((transportador) => (
                      <MenuItem
                        key={transportador.idcTransportadora}
                        value={transportador.idcTransportadora}
                      >
                        {transportador.nomeTransportadora}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <FormControl
                  sx={{ minWidth: 200, flexGrow: 1, maxWidth: 250, height: 25 }}
                >
                  <InputLabel
                    id="select-situacao-label"
                    style={{ marginTop: -14 }}
                  >
                    Situação
                  </InputLabel>
                  <Select
                    labelId="select-situacao-label"
                    value={filtroSituacao}
                    style={{ height: 25 }}
                    onChange={(e) =>
                      setFiltroSituacao(e.target.value as number | "")
                    }
                  >
                    <MenuItem value="">
                      <em>Todas</em>
                    </MenuItem>
                    <MenuItem value={1}>{situacaoTexto(1)}</MenuItem>
                    <MenuItem value={6}>{situacaoTexto(6)}</MenuItem>
                    <MenuItem value={3}>{situacaoTexto(3)}</MenuItem>
                    <MenuItem value={4}>{situacaoTexto(4)}</MenuItem>
                    <MenuItem value={5}>{situacaoTexto(5)}</MenuItem>
                  </Select>
                </FormControl>
              </Box>

              <Box sx={{ flex: 1, overflow: "hidden" }}>
                <CustomTable
                  data={sortedData}
                  columns={colunasAgendamento}
                  maxHeight="100%"
                  onRowClick={(row) => {
                    setAgendamentoModal(true);
                    setLinhaSelecionada(row);
                  }}
                  orderBy={orderBy}
                  orderAsc={orderAsc}
                  onSortRequest={handleSortRequest}
                />
              </Box>
            </StyledPaper>
          </Box>

          {/* Agenda Lateral - direita */}
          <Paper
            sx={{
              width: 320,
              height: "96%",
              overflow: "auto",
              margin: 1,
              marginTop: 2,
              p: 2,
              backgroundColor: "#f8f9fa",
              borderLeft: "1px solid #e0e0e0",
              flexShrink: 0, // Impede que a agenda shrink
            }}
          >
            <Typography
              variant="h6"
              sx={{
                mb: 2,
                fontWeight: "bold",
                textAlign: "center",
                color: theme.palette.primary.main,
              }}
            >
              Agenda do Dia
            </Typography>

            <Box sx={{ mb: 3 }}>
              <Typography
                variant="subtitle2"
                sx={{
                  fontWeight: "bold",
                  color: "#ff9800",
                  mb: 1,
                  borderBottom: "1px solid #ff9800",
                  pb: 0.5,
                }}
              >
                MANHÃ (06:00 - 11:30)
              </Typography>
              {agendaHorarios
                .filter((horario) => horario.periodo === "manha")
                .map((horario, index) => (
                  <HorarioAgendaItem key={index} horario={horario} />
                ))}
            </Box>

            <Box sx={{ mb: 3 }}>
              <Typography
                variant="subtitle2"
                sx={{
                  fontWeight: "bold",
                  color: "#2196f3",
                  mb: 1,
                  borderBottom: "1px solid #2196f3",
                  pb: 0.5,
                }}
              >
                TARDE (12:00 - 17:30)
              </Typography>
              {agendaHorarios
                .filter((horario) => horario.periodo === "tarde")
                .map((horario, index) => (
                  <HorarioAgendaItem key={index} horario={horario} />
                ))}
            </Box>

            <Box sx={{ mb: 3 }}>
              <Typography
                variant="subtitle2"
                sx={{
                  fontWeight: "bold",
                  color: "#9c27b0",
                  mb: 1,
                  borderBottom: "1px solid #9c27b0",
                  pb: 0.5,
                }}
              >
                NOITE (18:00 - 22:00)
              </Typography>
              {agendaHorarios
                .filter((horario) => horario.periodo === "noite")
                .map((horario, index) => (
                  <HorarioAgendaItem key={index} horario={horario} />
                ))}
            </Box>
          </Paper>
        </Box>
      </Box>

      <Dialog
        open={!!agendamentoModal}
        onClose={() => setAgendamentoModal(false)}
        fullWidth
      >
        <DialogTitle>
          Detalhes do Agendamento - {linhaSelecionada?.codigoAgendamento}
        </DialogTitle>
        <DialogContent dividers>
          {linhaSelecionada && (
            <>
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                Dados do Motorista
              </Typography>
              <Typography>Nome: {linhaSelecionada.nomeMotorista}</Typography>
              <Typography>
                CNH: {linhaSelecionada.carteiraHabilitacao}
              </Typography>
              <Typography>Placa: {linhaSelecionada.placaVeiculo}</Typography>

              <Typography
                variant="subtitle1"
                fontWeight="bold"
                gutterBottom
                sx={{ mt: 2 }}
              >
                Informações do Agendamento
              </Typography>
              <Typography>
                Horário:{" "}
                {new Date(linhaSelecionada.data).toLocaleString("pt-BR", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </Typography>
              <Typography>
                {TipoCarga[linhaSelecionada.tipoPedido]}
              </Typography>

              <Box sx={{ mt: 2 }}>
                <Typography variant="subtitle1" fontWeight="bold">
                  Selecionar destino:
                </Typography>
                <Select
                  fullWidth
                  value={idLocalSelecionado}
                  disabled={
                    !dadosLocaisSelecionado.length || 
                    dadosLocaisSelecionado[0]?.nomeLocal === linhaSelecionada?.nomeLocal
                  }
                  onChange={(e) => {
                    setIdLocalSelecionado(Number(e.target.value));
                  }}
                >
                  {dadosLocaisSelecionado.map((local) => (
                    <MenuItem
                      key={local.idcLocal}
                      value={local.idcLocal}
                      disabled={
                        0 >= (local.quantidadeMaxVeiculo ?? 0)
                      }
                    >
                      {local.codigoLocal} - {local.nomeLocal} (
                      {local.quantidadeAtualVeiculo}/
                      {local.quantidadeMaxVeiculo ?? 0})
                    </MenuItem>
                  ))}
                </Select>
              </Box>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button color="error" onClick={() => setAgendamentoModal(false)}>
            Recusar
          </Button>
          <Button
            color="success"
            variant="contained"
            disabled={
              !dadosLocaisSelecionado.length || 
              dadosLocaisSelecionado[0]?.nomeLocal === linhaSelecionada?.nomeLocal
            }
            onClick={handleCheckIn}
          >
            Liberar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}