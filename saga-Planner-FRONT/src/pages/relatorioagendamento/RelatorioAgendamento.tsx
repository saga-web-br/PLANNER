/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect, useCallback, useMemo } from "react";
import Navbar from "../../components/Navbar/Navbar";
import {
  Box,
  Typography,
  Paper,
  Chip,
  Tooltip as MuiTooltip,
  Button,
  Modal,
  Autocomplete,
  TextField,
  FormControlLabel,
  Checkbox,
} from "@mui/material";
import {
  CalendarioComGrafico,
  ModoConfig,
} from "../../components/AgendamentoCalendario/CalendarioGrafico";
import { format, isSameDay } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  Agendamento,
  Ordem,
  Veiculo,
  AgendamentoResponseDTO as BaseAgendamentoResponseDTO,
  Motorista,
  situacaoOpcoes,
} from "../../interfaces/agendamento";
import { ITransportadora } from "../../interfaces/veiculo";
import { AxiosError } from "axios";
import api from "../../services/api";
import {
  idEmpresa,
  idTransportadora,
  idTipoUsuario,
} from "../../services/globals";
import { PageHeader } from "../../components/PageHeader";

interface RotaOption {
  idcRota: number;
  nomeRota: string;
}

interface IFluxoOperacao {
  idcFluxoOperacao: number;
  nomeFluxoOperacao: string;
}

interface AgendamentoResponseDTO extends BaseAgendamentoResponseDTO {
  idcFluxoOperacao?: number;
  fluxoOperacao?: IFluxoOperacao;
}

interface ApiError {
  error: string;
}

const isApiError = (data: any): data is ApiError => {
  return data && typeof data.error === "string";
};

const RelatorioAgendamento: React.FC = () => {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [modoVisualizacao, setModoVisualizacao] = useState<
    "carga" | "descarga"
  >("carga");
  const [agendamentos, setAgendamentos] = useState<AgendamentoResponseDTO[]>(
    [],
  );
  const [carregando, setCarregando] = useState<boolean>(true);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [motoristas, setMotoristas] = useState<Motorista[]>([]);
  const [transportadoras, setTransportadoras] = useState<ITransportadora[]>([]);
  const [fluxosOperacao, setFluxosOperacao] = useState<IFluxoOperacao[]>([]);
  const [filtroTransportadoraId, setFiltroTransportadoraId] = useState<
    number | null
  >(null);
  const [incluirFinalizados, setIncluirFinalizados] = useState<boolean>(false);

  const modosRelatorio: ModoConfig[] = [
    { key: "carga", label: "Cargas", cor: "#4CAF50" },
    { key: "descarga", label: "Descargas", cor: "#FF5252" },
  ];

  const siteID = useMemo(
    () => Number(localStorage.getItem("SITE_ID") || 0),
    [],
  );

  const recarregarDados = useCallback(async () => {
    setCarregando(true);
    if (siteID) {
      try {
        const params = new URLSearchParams({
          idcSite: siteID.toString(),
          includes: "ordens,rota,veiculo,motorista,fluxoOperacao",
          incluirFinalizados: String(incluirFinalizados),
        });

        const transportadoraQueryId =
          idTipoUsuario === 2 ? idTransportadora : filtroTransportadoraId;

        if (transportadoraQueryId) {
          params.append("idcTransportadora", transportadoraQueryId.toString());
        }

        const [
          responseAgendamentos,
          responseTransportadoras,
          responseFluxos,
        ] = await Promise.all([
          api.get<AgendamentoResponseDTO[]>("/Agendamento", { params }),
          idTipoUsuario !== 2
            ? api.get<ITransportadora[]>(
                `/Transportadora?idcEmpresa=${idEmpresa}`,
              )
            : Promise.resolve({ data: [] }),
          api.get<IFluxoOperacao[]>(`/FluxoOperacao?idEmpresa=${idEmpresa}`),
        ]);

        const agendamentosData = responseAgendamentos.data || [];
        setAgendamentos(agendamentosData);
        setTransportadoras(responseTransportadoras.data || []);
        setFluxosOperacao(responseFluxos.data || []);

        if (agendamentosData.length > 0) {
          const [responseVeiculos, responseMotorista] = await Promise.all([
            api.get<Veiculo[]>(`/Veiculo/?idcEmpresa=${idEmpresa}`),
            api.get<Motorista[]>(`/Motorista?idcEmpresa=${idEmpresa}`),
          ]);
          setVeiculos(responseVeiculos.data || []);
          setMotoristas(responseMotorista.data || []);
        } else {
          setVeiculos([]);
          setMotoristas([]);
        }
      } catch (error) {
        console.error("Erro ao carregar dados:", error);
      } finally {
        setCarregando(false);
      }
    }
  }, [filtroTransportadoraId, incluirFinalizados, siteID]);

  useEffect(() => {
    recarregarDados();
  }, [recarregarDados]);

  const handleDayClick = (date: Date) => {
    setCurrentDate(date);
  };

  const handlePrevMonth = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() - 1);
    setCurrentDate(newDate);
  };

  const handleNextMonth = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + 1);
    setCurrentDate(newDate);
  };

  const handleChangeModo = (modo: any) => {
    if (modo === "carga" || modo === "descarga") {
      setModoVisualizacao(modo);
    }
  };

  const agendamentosVisiveis = useMemo(() => {
    return agendamentos.filter((agendamento) =>
      modoVisualizacao === "carga"
        ? agendamento.idcTipoPedido === 1
        : agendamento.idcTipoPedido === 2,
    );
  }, [agendamentos, modoVisualizacao]);

  const agendamentosDoDia = useMemo(() => {
    return agendamentosVisiveis
      .filter((agendamento) =>
        isSameDay(new Date(agendamento.data), currentDate),
      )
      .sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime());
  }, [agendamentosVisiveis, currentDate]);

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
        <PageHeader title="Monitoria de Agendamentos" />

        <Box
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: { xs: "column", lg: "row" },
            gap: { xs: 1, sm: 2 },
            p: { xs: 1, sm: 2 },
            pt: { xs: 0.5, sm: 1 },
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              width: { xs: "100%", lg: "34%", xl: "32%" },
              display: "flex",
              flexDirection: "column",
              backgroundColor: "#fff",
              borderRadius: 2,
              boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.1)",
              overflow: "hidden",
              minHeight: { xs: "400px", lg: "auto" },
              p: { xs: 0.5, sm: 2 },
            }}
          >
            <CalendarioComGrafico
              agendamentos={agendamentosVisiveis}
              dataAtual={currentDate}
              modoVisualizacao={modoVisualizacao}
              onDayClick={handleDayClick}
              onPrevMonth={handlePrevMonth}
              onNextMonth={handleNextMonth}
              onChangeModo={handleChangeModo}
              modos={modosRelatorio}
              mostrarSeletorModo={true}
              mostrarGrafico={true}
              tituloGrafico={`Distribuição ${
                modoVisualizacao === "carga" ? "de Cargas" : "de Descargas"
              } por Horário`}
              configuracaoBarras={{
                carga: { nome: "Cargas", cor: "#4CAF50" },
                descarga: { nome: "Descargas", cor: "#FF5252" },
              }}
              compacto={true}
              style={{ height: "100%" }}
            />
          </Box>

          <Box
            sx={{
              width: { xs: "100%", lg: "66%", xl: "68%" },
              display: "flex",
              flexDirection: "column",
              backgroundColor: "#fff",
              borderRadius: 2,
              boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.1)",
              overflow: "hidden",
              p: { xs: 1, sm: 1.5 },
            }}
          >
            <Box
              sx={{
                mb: 1.5,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 1,
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Typography
                  variant="h5"
                  sx={{
                    fontWeight: "bold",
                    fontSize: { xs: "1rem", sm: "1.2rem" },
                    minWidth: 0,
                  }}
                >
                  {modoVisualizacao === "carga" ? "Cargas" : "Descargas"} do dia
                </Typography>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={incluirFinalizados}
                      onChange={(e) => setIncluirFinalizados(e.target.checked)}
                      size="small"
                    />
                  }
                  label="Incluir Finalizados e Cancelados"
                  sx={{
                    paddingLeft: "20px",
                    color: "text.secondary",
                    "& .MuiTypography-root": {
                      fontSize: { xs: "0.8rem", sm: "0.9rem" },
                    },
                  }}
                />
              </Box>
              <Typography
                variant="h6"
                sx={{
                  color: "#1976d2",
                  fontWeight: "medium",
                  fontSize: { xs: "0.9rem", sm: "1rem" },
                  textAlign: { xs: "right", sm: "left" },
                  minWidth: 0,
                }}
              >
                {format(currentDate, "dd 'de' MMMM 'de' yyyy", {
                  locale: ptBR,
                })}
              </Typography>
            </Box>

            {idTipoUsuario !== 2 && (
              <Autocomplete
                options={transportadoras}
                getOptionLabel={(option) => option.nomeTransportadora}
                value={
                  transportadoras.find(
                    (t) => t.idcTransportadora === filtroTransportadoraId,
                  ) || null
                }
                onChange={(_, newValue) => {
                  setFiltroTransportadoraId(
                    newValue ? newValue.idcTransportadora : null,
                  );
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Filtrar por Transportadora"
                    size="small"
                  />
                )}
                sx={{ mb: 2, backgroundColor: "white" }}
                isOptionEqualToValue={(option, value) =>
                  option.idcTransportadora === value.idcTransportadora
                }
              />
            )}

            <Box
              sx={{
                flex: 1,
                overflow: "auto",
                display: "flex",
                flexDirection: "column",
                gap: { xs: 1, sm: 1.5 },
                pr: { xs: 0, sm: 0.5 },
              }}
            >
              {carregando ? (
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    height: "100%",
                    color: "#757575",
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{
                      mb: 1,
                      fontSize: { xs: "1rem", sm: "1.1rem" },
                    }}
                  >
                    Carregando agendamentos...
                  </Typography>
                </Box>
              ) : agendamentosDoDia.length > 0 ? (
                agendamentosDoDia.map((agendamento) => (
                  <AgendamentoCard
                    key={agendamento.idcAgendamento}
                    agendamento={agendamento}
                    veiculos={veiculos}
                    motoristas={motoristas}
                    ordens={agendamento.ordens || []}
                    fluxosOperacao={fluxosOperacao}
                    onUpdate={recarregarDados}
                  />
                ))
              ) : (
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    height: "100%",
                    color: "#757575",
                    textAlign: "center",
                    p: 2,
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{
                      mb: 1,
                      fontSize: { xs: "1rem", sm: "1.1rem" },
                    }}
                  >
                    Nenhum agendamento encontrado
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      fontSize: { xs: "0.85rem", sm: "0.9rem" },
                    }}
                  >
                    {modoVisualizacao === "carga"
                      ? "Não há cargas agendadas para esta data."
                      : "Não há descargas agendadas para esta data."}
                  </Typography>
                </Box>
              )}
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

const AgendamentoCard: React.FC<{
  agendamento: AgendamentoResponseDTO;
  veiculos: Veiculo[];
  motoristas: Motorista[];
  ordens: Ordem[];
  fluxosOperacao: IFluxoOperacao[];
  onUpdate: () => void;
}> = ({ agendamento, veiculos, motoristas, ordens, fluxosOperacao, onUpdate }) => {
  const [expanded, setExpanded] = useState<boolean>(false);
  const [modalErro, setModalErro] = useState<string | undefined>();
  const [editModalOpen, setEditModalOpen] = useState<boolean>(false);
  const [cancelModalOpen, setCancelModalOpen] = useState<boolean>(false);
  const [rotasDisponiveis, setRotasDisponiveis] = useState<RotaOption[]>([]);
  const [carregandoRotas, setCarregandoRotas] = useState<boolean>(false);
  const [editAgendamento, setEditAgendamento] = useState<Agendamento>({
    idcAgendamento: agendamento.idcAgendamento,
    idcSite: agendamento.idcSite,
    codigoAgendamento: agendamento.codigoAgendamento,
    data: agendamento.data,
    nrosltmp: agendamento.nrosltmp,
    idcTransportadora: agendamento.idcTransportadora,
    observacao: agendamento.observacao,
    situacaoAgendamento: agendamento.situacaoAgendamento,
    idcTipoPedido: agendamento.idcTipoPedido,
    idcVeiculo: agendamento.veiculo?.idcVeiculo,
    idcMotorista: agendamento.motorista?.idcMotorista,
    idcRota: agendamento.idcRota,
    idcFluxoOperacao: agendamento.idcFluxoOperacao,
    idcOrdens: agendamento.ordens
      ? agendamento.ordens
          .map((ordem) => ordem.idcOrdem)
          .filter((idc): idc is number => idc !== undefined)
      : [],
    idcLocal: agendamento.idcLocal,
  });
  const [salvando, setSalvando] = useState<boolean>(false);

  const totalVolumes = ordens.reduce(
    (sum, ordem) => sum + (ordem.numeroVolume || 0),
    0,
  );
  const totalQuantidadeSKU = ordens.reduce(
    (sum, ordem) => sum + (ordem.quantidadeSKU || 0),
    0,
  );
  const totalPeso = ordens.reduce((sum, ordem) => sum + (ordem.peso || 0), 0);
  const totalValorPedidos = ordens.reduce(
    (sum, ordem) => sum + (ordem.valor || 0),
    0,
  );

  const getSituacaoConfig = (situacao: number) => {
    switch (situacao) {
      case 1:
        return {
          color: "#795548",
          bgColor: "#FFF8E1",
          text: "AGUARDANDO CONFIRMAÇÃO",
        };
      case 2:
        return { color: "#1B5E20", bgColor: "#E8F5E9", text: "CONFIRMADO" };
      case 3:
        return { color: "#B71C1C", bgColor: "#FFEBEE", text: "CANCELADO" };
      case 4:
        return { color: "#0D47A1", bgColor: "#E3F2FD", text: "AGUARDANDO" };
      case 5:
        return { color: "#0D47A1", bgColor: "#E3F2FD", text: "EM ATENDIMENTO" };
      case 6:
        return { color: "#424242", bgColor: "#EEEEEE", text: "FINALIZADO" };
      default:
        return { color: "#424242", bgColor: "#EEEEEE", text: "DESCONHECIDO" };
    }
  };

  const situacaoConfig = getSituacaoConfig(
    agendamento.situacaoAgendamento || 1,
  );

  const isActionDisabled = [3, 5, 6].includes(agendamento.situacaoAgendamento);

  const buscarRotasTransportadora = async (idcTransportadora: number) => {
    if (!idcTransportadora) return;

    setCarregandoRotas(true);
    try {
      const response = await api.get<RotaOption[]>(
        `/Rota/porTransportadora?idcTransportadora=${idcTransportadora}`,
      );
      setRotasDisponiveis(response.data || []);
    } catch (error) {
      console.error("Erro ao buscar rotas da transportadora:", error);
      setRotasDisponiveis([]);
    } finally {
      setCarregandoRotas(false);
    }
  };

  const handleOpenEditModal = async () => {
    setEditAgendamento({
      idcAgendamento: agendamento.idcAgendamento,
      idcSite: agendamento.idcSite,
      codigoAgendamento: agendamento.codigoAgendamento,
      data: agendamento.data,
      nrosltmp: agendamento.nrosltmp,
      idcTransportadora: agendamento.idcTransportadora,
      observacao: agendamento.observacao,
      situacaoAgendamento: agendamento.situacaoAgendamento || 1,
      idcTipoPedido: agendamento.idcTipoPedido,
      idcVeiculo: agendamento.veiculo?.idcVeiculo,
      idcMotorista: agendamento.motorista?.idcMotorista,
      idcRota: agendamento.idcRota,
      idcFluxoOperacao: agendamento.idcFluxoOperacao,
      idcOrdens: agendamento.ordens
        ? agendamento.ordens
            .map((ordem) => ordem.idcOrdem)
            .filter((idc): idc is number => idc !== undefined)
        : [],
      idcLocal: agendamento.idcLocal,
    });

    if (agendamento.idcTransportadora) {
      await buscarRotasTransportadora(agendamento.idcTransportadora);
    }

    setEditModalOpen(true);
  };

  const handleSalvarEdicao = async () => {
    setSalvando(true);
    try {
      const payload = {
        ...editAgendamento,
        data: (() => {
          const currentDate = new Date(editAgendamento.data);
          return new Date(
            currentDate.getTime() - currentDate.getTimezoneOffset() * 60000,
          ).toISOString();
        })(),
        observacao: editAgendamento.observacao || "",
      };
      const response = await api.put(
        `/Agendamento/${editAgendamento.idcAgendamento}`,
        payload,
      );
      if (response.status === 200) {
        onUpdate();
        setEditModalOpen(false);
      }
    } catch (error) {
      const axiosError = error as AxiosError;
      let errorMessage = "Erro ao salvar.";

      if (axiosError.response?.data) {
        if (isApiError(axiosError.response.data)) {
          errorMessage = axiosError.response.data.error;
        } else if (typeof axiosError.response.data === "string") {
          errorMessage = axiosError.response.data;
        }
      }
      setModalErro(errorMessage);
    } finally {
      setSalvando(false);
    }
  };

  const handleCancelarAgendamento = async () => {
    setSalvando(true);
    try {
      const response = await api.delete(
        `/Agendamento/Cancelar/${agendamento.idcAgendamento}`,
      );
      if (response.status === 200) {
        onUpdate();
        setCancelModalOpen(false);
      }
    } catch (error) {
      const axiosError = error as AxiosError;
      let errorMessage = "Erro ao cancelar.";

      if (axiosError.response?.data) {
        if (isApiError(axiosError.response.data)) {
          errorMessage = axiosError.response.data.error;
        } else if (typeof axiosError.response.data === "string") {
          errorMessage = axiosError.response.data;
        }
      }
      setModalErro(errorMessage);
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Paper
      elevation={3}
      sx={{
        padding: { xs: "8px", sm: "12px" },
        borderRadius: "6px",
        display: "flex",
        flexDirection: "column",
        borderLeft: `4px solid ${situacaoConfig.color}`,
        "&:hover": {
          boxShadow: "0px 3px 10px rgba(0,0,0,0.12)",
          transform: "translateY(-1px)",
          transition: "all 0.2s ease",
        },
        minHeight: "auto",
        height: "auto",
        width: "100%",
      }}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 1.5,
          flexWrap: { xs: "wrap", sm: "nowrap" },
          gap: 1,
        }}
      >
        <Box
          sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0 }}
        >
          <Typography
            variant="subtitle1"
            sx={{
              fontWeight: "bold",
              fontSize: { xs: "1rem", sm: "1.2rem" },
              minWidth: 0,
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {agendamento.codigoAgendamento}
          </Typography>
          <Chip
            label={situacaoConfig.text}
            size="small"
            sx={{
              backgroundColor: situacaoConfig.bgColor,
              color: situacaoConfig.color,
              fontWeight: "bold",
              fontSize: { xs: "0.6rem", sm: "0.7rem" },
              height: { xs: "20px", sm: "22px" },
              padding: "0 4px",
            }}
          />
        </Box>
        <Box
          sx={{
            display: "flex",
            alignItems: "baseline",
            gap: 1.5,
            flexShrink: 0,
          }}
        >
          <MuiTooltip title="Horário Agendado">
            <Typography
              variant="h5"
              sx={{
                fontWeight: "bold",
                fontSize: { xs: "1.2rem", sm: "1.4rem" },
                color: "primary.main",
              }}
            >
              {" Previsto: "}
              {format(new Date(agendamento.data), "HH:mm")}
            </Typography>
          </MuiTooltip>

          {agendamento.dataChegada && (
            <MuiTooltip title="Hora da Chegada">
              <Typography
                variant="subtitle2"
                sx={{
                  fontWeight: "bold",
                  fontSize: { xs: "1.2rem", sm: "1.4rem" },
                  color: "text.secondary",
                }}
              >
                {" Chegada: "}
                {format(new Date(agendamento.dataChegada), "HH:mm")}
              </Typography>
            </MuiTooltip>
          )}

          {agendamento.dataInicioAtendimento && (
            <MuiTooltip title="Início do Atendimento">
              <Typography
                variant="subtitle2"
                sx={{
                  fontWeight: "bold",
                  fontSize: { xs: "1.2rem", sm: "1.4rem" },
                  color: "info.main",
                }}
              >
                {" Atendimento: "}
                {format(new Date(agendamento.dataInicioAtendimento), "HH:mm")}
              </Typography>
            </MuiTooltip>
          )}
        </Box>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "repeat(2, 1fr)",
            sm: "repeat(4, 1fr)",
            md: "repeat(8, 1fr)",
          },
          gap: { xs: 0.5, sm: 1 },
          mb: 1,
        }}
      >
        <Box>
          <Typography
            variant="caption"
            sx={{
              color: "text.secondary",
              fontSize: { xs: "0.8rem", sm: "1rem" },
              display: "block",
              mb: 0.2,
            }}
          >
            Veículo
          </Typography>
          <MuiTooltip
            title={
              agendamento.veiculo
                ? `${agendamento.veiculo.placaVeiculo} - ${agendamento.veiculo.nomeModeloVeiculo} - ${agendamento.veiculo.pesoTara}kg`
                : "Veículo não identificado"
            }
          >
            <Typography
              variant="body2"
              sx={{
                fontWeight: "medium",
                fontSize: { xs: "0.75rem", sm: "0.9rem" },
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {agendamento.veiculo ? agendamento.veiculo.placaVeiculo : "N/A"}
            </Typography>
          </MuiTooltip>
        </Box>

        <Box>
          <Typography
            variant="caption"
            sx={{
              color: "text.secondary",
              fontSize: { xs: "0.8rem", sm: "1rem" },
              display: "block",
              mb: 0.2,
            }}
          >
            Rota
          </Typography>
          <MuiTooltip
            title={agendamento.rota?.nomeRota || "Sem Rota"}
          >
            <Typography
              variant="body2"
              sx={{
                fontWeight: "medium",
                fontSize: { xs: "0.75rem", sm: "0.9rem" },
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                minWidth: "80px",
              }}
            >
              {agendamento.rota?.nomeRota || "Sem Rota"}
            </Typography>
          </MuiTooltip>
        </Box>

        <Box>
          <Typography
            variant="caption"
            sx={{
              color: "text.secondary",
              fontSize: { xs: "0.8rem", sm: "1rem" },
              display: "block",
              mb: 0.2,
            }}
          >
            Fluxo
          </Typography>
          <MuiTooltip
            title={agendamento.fluxoOperacao?.nomeFluxoOperacao || "Sem Fluxo"}
          >
            <Typography
              variant="body2"
              sx={{
                fontWeight: "medium",
                fontSize: { xs: "0.75rem", sm: "0.9rem" },
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                minWidth: "80px",
              }}
            >
              {agendamento.fluxoOperacao?.nomeFluxoOperacao || "Sem Fluxo"}
            </Typography>
          </MuiTooltip>
        </Box>

        <Box sx={{ display: { xs: "none", sm: "block" } }}>
          <Typography
            variant="caption"
            sx={{
              color: "text.secondary",
              fontSize: { xs: "0.8rem", sm: "1rem" },
              display: "block",
              mb: 0.2,
            }}
          >
            Motorista
          </Typography>
          <MuiTooltip
            title={
              agendamento.motorista
                ? `${agendamento.motorista.nomeMotorista} - ${
                    agendamento.motorista.carteiraHabilitacao || "CNH N/A"
                  }`
                : "Motorista não designado"
            }
          >
            <Typography
              variant="body2"
              sx={{
                fontWeight: "medium",
                fontSize: { xs: "0.75rem", sm: "0.9rem" },
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                minWidth: "80px",
              }}
            >
              {agendamento.motorista?.nomeMotorista || "Não designado"}
            </Typography>
          </MuiTooltip>
        </Box>

        <Box>
          <Typography
            variant="caption"
            sx={{
              color: "text.secondary",
              fontSize: { xs: "0.8rem", sm: "1rem" },
              display: "block",
              mb: 0.2,
            }}
          >
            Totais
          </Typography>
          <Typography
            variant="body2"
            sx={{
              fontWeight: "medium",
              fontSize: { xs: "0.7rem", sm: "0.8rem" },
            }}
          >
            {ordens.length} {ordens.length === 1 ? "Pedido" : "Pedidos"} •{" "}
            {totalVolumes} Vol.
          </Typography>
        </Box>

        <Box sx={{ display: { xs: "none", sm: "block" } }}>
          <Typography
            variant="caption"
            sx={{
              color: "text.secondary",
              fontSize: { xs: "0.8rem", sm: "0.9rem" },
              display: "block",
              mb: 0.2,
            }}
          >
            Peso
          </Typography>
          <Typography
            variant="body2"
            sx={{
              fontWeight: "medium",
              fontSize: { xs: "0.7rem", sm: "0.8rem" },
            }}
          >
            {totalPeso.toLocaleString()} kg
          </Typography>
        </Box>

        <Box sx={{ display: { xs: "none", sm: "block" } }}>
          <Typography
            variant="caption"
            sx={{
              color: "text.secondary",
              fontSize: { xs: "0.8rem", sm: "0.9rem" },
              display: "block",
              mb: 0.2,
            }}
          >
            Qtde. SKU
          </Typography>
          <Typography
            variant="body2"
            sx={{
              fontWeight: "medium",
              fontSize: { xs: "0.7rem", sm: "0.8rem" },
            }}
          >
            {totalQuantidadeSKU.toLocaleString()}
          </Typography>
        </Box>

        <Box sx={{ display: { xs: "none", md: "block" } }}>
          <Typography
            variant="caption"
            sx={{
              color: "text.secondary",
              fontSize: { xs: "0.8rem", sm: "1rem" },
              display: "block",
              mb: 0.2,
            }}
          >
            Valor Total
          </Typography>
          <Typography
            variant="body2"
            sx={{
              fontWeight: "medium",
              fontSize: { xs: "0.75rem", sm: "0.9rem" },
              color: "#1976d2",
            }}
          >
            R${" "}
            {totalValorPedidos.toLocaleString("pt-BR", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Typography>
        </Box>
      </Box>

      {expanded && (
        <Box sx={{ mt: 1, pt: 1, borderTop: "1px dashed #e0e0e0" }}>
           {agendamento.fluxoOperacao && (
            <Box sx={{ mb: 1.5 }}>
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary",
                  fontSize: { xs: "0.7rem", sm: "0.8rem" },
                  display: "block",
                  mb: 0.5,
                  fontWeight: "bold",
                }}
              >
                Fluxo de Operação
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  fontSize: { xs: "0.8rem", sm: "0.85rem" },
                  p: 1,
                  backgroundColor: "#f9f9f9",
                  borderRadius: "4px",
                }}
              >
                {agendamento.fluxoOperacao.nomeFluxoOperacao}
              </Typography>
            </Box>
          )}

          {agendamento.observacao && (
            <Box sx={{ mb: 1.5 }}>
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary",
                  fontSize: { xs: "0.7rem", sm: "0.8rem" },
                  display: "block",
                  mb: 0.5,
                  fontWeight: "bold",
                }}
              >
                Observações do Agendamento
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  fontSize: { xs: "0.8rem", sm: "0.85rem" },
                  p: 1,
                  backgroundColor: "#f9f9f9",
                  borderRadius: "4px",
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-word",
                }}
              >
                {agendamento.observacao}
              </Typography>
            </Box>
          )}
          <Typography
            variant="caption"
            sx={{
              color: "text.secondary",
              fontSize: { xs: "0.7rem", sm: "0.8rem" },
              display: "block",
              mb: 0.5,
              fontWeight: "bold",
            }}
          >
            Lista de Pedidos
          </Typography>
          <Box
            sx={{
              maxHeight: "120px",
              overflowY: "auto",
              p: 1,
              backgroundColor: "#f9f9f9",
              borderRadius: "4px",
            }}
          >
            {ordens.map((ordem, index) => (
              <Box
                key={index}
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  mb: 0.5,
                  pb: 0.5,
                  borderBottom:
                    index < ordens.length - 1 ? "1px solid #eee" : "none",
                  flexWrap: { xs: "wrap", sm: "nowrap" },
                  gap: 1,
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    fontSize: { xs: "0.7rem", sm: "0.8rem" },
                    minWidth: 0,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  #{ordem.idcOrdem} - {ordem.numero || "N/A"}
                </Typography>
                <Box sx={{ display: "flex", gap: 2, flexShrink: 0 }}>
                  <Typography
                    variant="caption"
                    sx={{ fontSize: { xs: "0.7rem", sm: "0.8rem" } }}
                  >
                    {ordem.numeroVolume || 0} Vol.
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ fontSize: { xs: "0.7rem", sm: "0.8rem" } }}
                  >
                    {ordem.peso?.toLocaleString() || 0} kg
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      fontSize: { xs: "0.7rem", sm: "0.8rem" },
                      fontWeight: "medium",
                    }}
                  >
                    R${" "}
                    {(ordem.valor || 0).toLocaleString("pt-BR", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      )}

      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          gap: 1,
          mt: "auto",
          borderTop: "1px solid #f0f0f0",
          pt: 1,
          flexWrap: { xs: "wrap", sm: "nowrap" },
        }}
      >
        <MuiTooltip
          title={expanded ? "Ver menos detalhes" : "Ver detalhes dos pedidos"}
        >
          <Button
            onClick={() => setExpanded(!expanded)}
            size="small"
            variant="outlined"
            sx={{
              fontSize: { xs: "0.8rem", sm: "0.9rem" },
              minWidth: { xs: "auto", sm: "80px" },
              px: { xs: 1, sm: 2 },
            }}
          >
            {expanded ? "Ver Menos" : "Ver Mais"}
          </Button>
        </MuiTooltip>

        <Box sx={{ display: "flex", gap: 1 }}>
          <MuiTooltip title="Editar veículo, motorista, rota e situação">
            <Button
              onClick={handleOpenEditModal}
              size="small"
              variant="contained"
              disabled={isActionDisabled}
              sx={{
                fontSize: { xs: "0.8rem", sm: "0.9rem" },
                minWidth: { xs: "auto", sm: "80px" },
                px: { xs: 1, sm: 2 },
              }}
            >
              Editar
            </Button>
          </MuiTooltip>

          <MuiTooltip title="Cancelar agendamento">
            <Button
              onClick={() => setCancelModalOpen(true)}
              size="small"
              variant="contained"
              color="error"
              disabled={isActionDisabled}
              sx={{
                fontSize: { xs: "0.8rem", sm: "0.9rem" },
                minWidth: { xs: "auto", sm: "80px" },
                px: { xs: 1, sm: 2 },
              }}
            >
              Cancelar
            </Button>
          </MuiTooltip>
        </Box>
      </Box>

      <Modal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        aria-labelledby="modal-edit-title"
      >
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: { xs: "90%", sm: 500 },
            maxWidth: "500px",
            bgcolor: "background.paper",
            borderRadius: "8px",
            boxShadow: 24,
            p: { xs: 2, sm: 4 },
            maxHeight: "90vh",
            overflow: "auto",
          }}
        >
          <Typography
            id="modal-edit-title"
            variant="h6"
            component="h2"
            sx={{
              mb: 2,
              fontWeight: "bold",
              fontSize: { xs: "1.1rem", sm: "1.25rem" },
            }}
          >
            Editar Agendamento #{agendamento.codigoAgendamento}
          </Typography>

          <Autocomplete
            fullWidth
            options={veiculos}
            getOptionLabel={(option) =>
              `${option.placaVeiculo} - ${option.nomeModeloVeiculo}`
            }
            value={
              veiculos.find(
                (v) => v.idcVeiculo === editAgendamento.idcVeiculo,
              ) || null
            }
            onChange={(_, newValue) => {
              setEditAgendamento((prev) => ({
                ...prev,
                idcVeiculo: newValue ? newValue.idcVeiculo : undefined,
              }));
            }}
            renderInput={(params) => <TextField {...params} label="Veículo" />}
            sx={{ mb: 2 }}
          />

          <Autocomplete
            fullWidth
            options={motoristas}
            getOptionLabel={(option) => option.nomeMotorista}
            value={
              motoristas.find(
                (m) => m.idcMotorista === editAgendamento.idcMotorista,
              ) || null
            }
            onChange={(_, newValue) => {
              setEditAgendamento((prev) => ({
                ...prev,
                idcMotorista: newValue ? newValue.idcMotorista : undefined,
              }));
            }}
            renderInput={(params) => (
              <TextField {...params} label="Motorista" />
            )}
            sx={{ mb: 2 }}
          />

          <Autocomplete
            fullWidth
            options={rotasDisponiveis}
            getOptionLabel={(option) => option.nomeRota}
            value={
              rotasDisponiveis.find(
                (r) => r.idcRota === editAgendamento.idcRota,
              ) || null
            }
            onChange={(_, newValue) => {
              setEditAgendamento((prev) => ({
                ...prev,
                idcRota: newValue ? newValue.idcRota : undefined,
              }));
            }}
            loading={carregandoRotas}
            renderInput={(params) => <TextField {...params} label="Rota" />}
            sx={{ mb: 2 }}
          />
          
          <Autocomplete
            fullWidth
            options={fluxosOperacao}
            getOptionLabel={(option) => option.nomeFluxoOperacao}
            value={
              fluxosOperacao.find(
                (f) => f.idcFluxoOperacao === editAgendamento.idcFluxoOperacao,
              ) || null
            }
            onChange={(_, newValue) => {
              setEditAgendamento((prev) => ({
                ...prev,
                idcFluxoOperacao: newValue ? newValue.idcFluxoOperacao : undefined,
              }));
            }}
            renderInput={(params) => <TextField {...params} label="Fluxo de Operação" />}
            sx={{ mb: 2 }}
          />

          <TextField
            fullWidth
            label="Data"
            type="date"
            InputLabelProps={{ shrink: true }}
            value={
              editAgendamento.data
                ? format(new Date(editAgendamento.data), "yyyy-MM-dd")
                : ""
            }
            onChange={(e) => {
              const newDateStr = e.target.value;
              if (!newDateStr) return;
              const originalDate = new Date(editAgendamento.data);
              const hours = originalDate.getHours();
              const minutes = originalDate.getMinutes();

              const [year, month, day] = newDateStr.split("-").map(Number);
              const newDate = new Date(editAgendamento.data);
              newDate.setFullYear(year, month - 1, day);
              newDate.setHours(hours, minutes);

              setEditAgendamento((prev) => ({
                ...prev,
                data: newDate.toISOString(),
              }));
            }}
            sx={{ mb: 2, flex: 1 }}
          />

          <TextField
            fullWidth
            label="Horário"
            type="time"
            InputLabelProps={{ shrink: true }}
            value={
              editAgendamento.data
                ? format(new Date(editAgendamento.data), "HH:mm")
                : ""
            }
            onChange={(e) => {
              const [hours, minutes] = e.target.value.split(":");
              const currentDate = new Date(editAgendamento.data);
              currentDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);
              setEditAgendamento((prev) => ({
                ...prev,
                data: currentDate.toISOString(),
              }));
            }}
            sx={{ mb: 2 }}
          />

          <Autocomplete
            fullWidth
            options={situacaoOpcoes}
            getOptionLabel={(option) => option.label}
            value={
              situacaoOpcoes.find(
                (s) => s.value === editAgendamento.situacaoAgendamento,
              ) || situacaoOpcoes[0]
            }
            onChange={(_, newValue) => {
              setEditAgendamento((prev) => ({
                ...prev,
                situacaoAgendamento: newValue ? newValue.value : 1,
              }));
            }}
            renderInput={(params) => <TextField {...params} label="Situação" />}
            sx={{ mb: 3 }}
          />

          <TextField
            fullWidth
            multiline
            rows={4}
            label="Observações"
            type="text"
            value={editAgendamento.observacao || ""}
            onChange={(e) => {
              setEditAgendamento((prev) => ({
                ...prev,
                observacao: e.target.value,
              }));
            }}
            sx={{ mb: 1.5 }}
          />

          <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}>
            <Button
              onClick={() => setEditModalOpen(false)}
              variant="outlined"
              disabled={salvando}
            >
              Cancelar
            </Button>
            <Button
              onClick={() => {
                handleSalvarEdicao();
                setModalErro(undefined);
              }}
              variant="contained"
              disabled={salvando}
            >
              {salvando ? "Salvando..." : "Salvar"}
            </Button>
          </Box>

          {modalErro && (
            <Box
              sx={{
                mt: 1,
                p: 1,
                bgcolor: "#ffebee",
                borderRadius: 1,
                border: "1px solid #f44336",
              }}
            >
              {modalErro
                .split("\n")
                .filter((line) => line.trim() !== "")
                .map((line, index) => (
                  <Typography
                    key={index}
                    variant="body2"
                    color="error"
                    component="div"
                    sx={{
                      display: "flex",
                      alignItems: "flex-start",
                      lineHeight: 1.5,
                      fontSize: { xs: "0.8rem", sm: "0.875rem" },
                      ...(index === 0
                        ? { mb: 0, fontWeight: 500 }
                        : {
                            position: "relative",
                            pl: 2,
                            "&::before": {
                              content: '"– "',
                              position: "absolute",
                              left: 0,
                              color: "#f44336",
                            },
                          }),
                    }}
                  >
                    {line}
                  </Typography>
                ))}
            </Box>
          )}
        </Box>
      </Modal>

      <Modal
        open={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        aria-labelledby="modal-cancel-title"
      >
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: { xs: "90%", sm: 500 },
            maxWidth: "500px",
            bgcolor: "background.paper",
            borderRadius: "8px",
            boxShadow: 24,
            p: { xs: 2, sm: 4 },
          }}
        >
          <Typography
            id="modal-cancel-title"
            variant="h6"
            component="h2"
            sx={{
              mb: 2,
              fontWeight: "bold",
              color: "#d32f2f",
              fontSize: { xs: "1.1rem", sm: "1.25rem" },
            }}
          >
            Confirmar Cancelamento
          </Typography>

          <Typography
            variant="body1"
            sx={{
              mb: 3,
              fontSize: { xs: "0.9rem", sm: "1rem" },
            }}
          >
            Tem certeza que deseja cancelar o agendamento #
            <strong>{agendamento.codigoAgendamento}</strong>?
          </Typography>

          <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}>
            <Button
              onClick={() => setCancelModalOpen(false)}
              variant="outlined"
              disabled={salvando}
            >
              Voltar
            </Button>
            <Button
              onClick={() => {
                handleCancelarAgendamento();
                setModalErro(undefined);
              }}
              variant="contained"
              color="error"
              disabled={salvando}
            >
              {salvando ? "Cancelando..." : "Confirmar Cancelamento"}
            </Button>
          </Box>

          {modalErro && (
            <Box
              sx={{
                mt: 1,
                p: 1,
                bgcolor: "#ffebee",
                borderRadius: 1,
                border: "1px solid #f44336",
              }}
            >
              {modalErro
                .split("\n")
                .filter((line) => line.trim() !== "")
                .map((line, index) => (
                  <Typography
                    key={index}
                    variant="body2"
                    color="error"
                    component="div"
                    sx={{
                      display: "flex",
                      alignItems: "flex-start",
                      lineHeight: 1.5,
                      fontSize: { xs: "0.8rem", sm: "0.875rem" },
                      ...(index === 0
                        ? { mb: 1, fontWeight: 500 }
                        : {
                            position: "relative",
                            pl: 2,
                            "&::before": {
                              content: '"– "',
                              position: "absolute",
                              left: 0,
                              color: "#f44336",
                            },
                          }),
                    }}
                  >
                    {line}
                  </Typography>
                ))}
            </Box>
          )}
        </Box>
      </Modal>
    </Paper>
  );
};

export default RelatorioAgendamento;