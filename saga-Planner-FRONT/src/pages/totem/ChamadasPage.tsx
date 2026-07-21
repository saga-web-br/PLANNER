import { useState, useEffect, useRef } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Avatar,
  Paper,
  Fade,
  Zoom,
  CircularProgress,
  Alert,
} from "@mui/material";
import {
  Person as PersonIcon,
  DirectionsCar as CarIcon,
  LocationOn as LocationIcon,
  Schedule as ScheduleIcon,
  NotificationImportant as NotificationIcon,
} from "@mui/icons-material";
import { keyframes } from "@mui/system";

import api from "../../services/api";
import { siteID } from "../../services/globals";
import { formatDate, formatTime } from "./Globals";
import { AgendamentoResponseDTO } from "../../interfaces/agendamento";

const pulseAnimation = keyframes`
  0% {
    transform: scale(0.95);
    box-shadow: 0 0 0 0 rgba(76, 175, 80, 0.7);
  }
  70% {
    transform: scale(1);
    box-shadow: 0 0 0 20px rgba(76, 175, 80, 0);
  }
  100% {
    transform: scale(0.95);
    box-shadow: 0 0 0 0 rgba(76, 175, 80, 0);
  }
`;

const bounceAnimation = keyframes`
  0%, 20%, 50%, 80%, 100% {
    transform: translateY(0);
  }
  40% {
    transform: translateY(-20px);
  }
  60% {
    transform: translateY(-10px);
  }
`;

const PaginaChamadas = () => {
  const [agendamentos, setAgendamentos] = useState<AgendamentoResponseDTO[]>(
    [],
  );
  const [agendamentoAtual, setAgendamentoAtual] =
    useState<AgendamentoResponseDTO | null>(null);
  //const [locais, setLocais] = useState<LocalDTO[]>([])
  const [isNewCall, setIsNewCall] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const ultimoAgendamentoMostrado = useRef<AgendamentoResponseDTO | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Atualizar relógio a cada segundo
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  /*const getNomeLocal = (idcLocal: number) => {
    const local = locais.find(l => l.idcLocal === idcLocal);
    return local?.nomeLocal || 'N/A';
  }*/

  // Função para buscar agendamentos
  const fetchAgendamentos = async () => {
    try {
      setError(null);

      const response = await api.get(`/Agendamento`, {
        params: {
          idcSite: String(siteID),
          intervaloMinutos: "3000",
          situacaoAgendamento: 5,
        },
      });
      const novosAgendamentos: AgendamentoResponseDTO[] = response.data;

      /*const reponseLocais = await api.get(`/Locais/listar-locais?idcSite=${siteID}`);
      setLocais(reponseLocais.data as LocalDTO[])*/

      if (novosAgendamentos.length > 0) {
        // Sempre pegar o mais recente
        const agendamentoMaisRecente =
          novosAgendamentos[novosAgendamentos.length - 1];

        const isNovoAgendamento =
          !ultimoAgendamentoMostrado.current ||
          ultimoAgendamentoMostrado.current.idcAgendamento !==
            agendamentoMaisRecente.idcAgendamento;

        setAgendamentoAtual(agendamentoMaisRecente);

        if (isNovoAgendamento) {
          setIsNewCall(true);

          ultimoAgendamentoMostrado.current = agendamentoMaisRecente;

          if (audioRef.current) {
            audioRef.current
              .play()
              .catch((e) => console.log("Erro ao tocar áudio:", e));
          }

          setTimeout(() => {
            setIsNewCall(false);
          }, 10000);
        }
      } else {
        setAgendamentoAtual(null);
        ultimoAgendamentoMostrado.current = null;
      }

      setAgendamentos(novosAgendamentos.slice(-15));
      setLoading(false);
    } catch (error) {
      console.error("Erro ao buscar agendamentos:", error);
      setError("Erro ao carregar agendamentos");
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgendamentos();
    const interval = setInterval(fetchAgendamentos, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Box
      sx={{
        width: "100vw",
        height: "100vh",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        display: "flex",
        overflow: "hidden",
      }}
    >
      <audio ref={audioRef} preload="auto">
        <source
          src="data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmccBTuQ1OXFeCYDLH/D7N2SRQMTXrHm66dXEwxGneHyu2EZBMPHrStbqN3yBPbBl4o="
          type="audio/wav"
        />
      </audio>

      {error && (
        <Alert
          severity="error"
          sx={{
            position: "absolute",
            top: 16,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 2000,
          }}
        >
          {error}
        </Alert>
      )}

      <Box sx={{ flex: 1, p: 2 }}>
        <Fade in={true} timeout={1000}>
          <Paper
            elevation={isNewCall ? 24 : 8}
            sx={{
              width: "100%",
              height: "100%",
              borderRadius: 3,
              position: "relative",
              overflow: "hidden",
              background: isNewCall
                ? "linear-gradient(135deg, #4CAF50 0%, #45a049 100%)"
                : "linear-gradient(135deg, #ffffff 0%, #f5f5f5 100%)",
              animation: isNewCall ? `${pulseAnimation} 2s infinite` : "none",
              transform: isNewCall ? "scale(0.95)" : "scale(1)",
              transition: "all 0.5s ease-in-out",
            }}
          >
            {loading ? (
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  height: "100%",
                  flexDirection: "column",
                  gap: 3,
                }}
              >
                <CircularProgress size={100} />
                <Typography variant="h3">Carregando agendamentos...</Typography>
              </Box>
            ) : agendamentoAtual ? (
              <Box sx={{ height: "100%", position: "relative" }}>
                {isNewCall && (
                  <Zoom in={isNewCall}>
                    <Box
                      sx={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        background: "rgba(255, 255, 255, 0.95)",
                        py: { xs: 2, md: 3, lg: 4 },
                        zIndex: 10,
                        animation: `${bounceAnimation} 2s infinite`,
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: { xs: 2, md: 3, lg: 4 },
                        }}
                      >
                        <NotificationIcon
                          sx={{
                            fontSize: { xs: 50, md: 60, lg: 80 },
                            color: "#4CAF50",
                          }}
                        />
                        <Typography
                          sx={{
                            fontWeight: "bold",
                            color: "#4CAF50",
                            fontSize: "clamp(2rem, 6vw, 4rem)",
                            lineHeight: 1.2,
                          }}
                        >
                          NOVA CHAMADA!
                        </Typography>
                      </Box>
                    </Box>
                  </Zoom>
                )}

                <Box
                  sx={{
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    alignItems: "center",
                    p: { xs: 2, md: 3, lg: 4 },
                    pt: isNewCall
                      ? { xs: 8, md: 10, lg: 12 }
                      : { xs: 2, md: 3, lg: 4 },
                    transition: "padding-top 0.3s ease-in-out",
                  }}
                >
                  <Typography
                    variant="h1"
                    sx={{
                      fontWeight: "bold",
                      mb: { xs: 4, md: 6, lg: 8 },
                      color: isNewCall ? "white" : "#1a237e",
                      textAlign: "center",
                      fontSize: "clamp(2rem, 6vw, 4rem)",
                      lineHeight: 1.2,
                    }}
                  >
                    CHAMADA EM ATENDIMENTO
                  </Typography>

                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: "1fr",
                      gridTemplateRows: "2fr 1fr",
                      gap: 4,
                      width: "100%",
                      maxWidth: 1200,
                      height: "60%",
                    }}
                  >
                    <Card
                      elevation={isNewCall ? 0 : 6}
                      sx={{
                        borderRadius: 4,
                        background: isNewCall
                          ? "rgba(255, 255, 255, 0.2)"
                          : "linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        minHeight: "200px",
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 6,
                          flexWrap: "wrap",
                          p: 6,
                          textAlign: "center",
                          width: "100%",
                        }}
                      >
                        <Avatar
                          sx={{
                            width: { xs: 100, md: 120, lg: 140 },
                            height: { xs: 100, md: 120, lg: 140 },
                            bgcolor: isNewCall
                              ? "rgba(255,255,255,0.3)"
                              : "#1976d2",
                            flexShrink: 0,
                          }}
                        >
                          <PersonIcon
                            sx={{ fontSize: { xs: 50, md: 60, lg: 70 } }}
                          />
                        </Avatar>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography
                            variant="h4"
                            sx={{
                              color: isNewCall
                                ? "rgba(255,255,255,0.8)"
                                : "#666",
                              mb: 2,
                              fontSize: {
                                xs: "1.5rem",
                                md: "2rem",
                                lg: "2.5rem",
                              },
                            }}
                          >
                            Motorista
                          </Typography>
                          <Typography
                            sx={{
                              fontWeight: "bold",
                              color: isNewCall ? "white" : "#1a237e",
                              fontSize: "clamp(1.5rem, 8vw, 4rem)",
                              lineHeight: 1.2,
                              wordBreak: "break-word",
                              overflow: "hidden",
                              display: "-webkit-box",
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: "vertical",
                            }}
                          >
                            {agendamentoAtual.motorista?.nomeMotorista || "N/A"}
                          </Typography>
                        </Box>
                      </Box>
                    </Card>

                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: 4,
                        height: "100%",
                      }}
                    >
                      <Card
                        elevation={isNewCall ? 0 : 6}
                        sx={{
                          borderRadius: 4,
                          background: isNewCall
                            ? "rgba(255, 255, 255, 0.2)"
                            : "linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          minHeight: "180px",
                        }}
                      >
                        <CardContent
                          sx={{ p: 4, textAlign: "center", width: "100%" }}
                        >
                          <Avatar
                            sx={{
                              width: { xs: 80, md: 100, lg: 120 },
                              height: { xs: 80, md: 100, lg: 120 },
                              bgcolor: isNewCall
                                ? "rgba(255,255,255,0.3)"
                                : "#388e3c",
                              mx: "auto",
                              mb: 3,
                            }}
                          >
                            <CarIcon
                              sx={{ fontSize: { xs: 40, md: 50, lg: 60 } }}
                            />
                          </Avatar>
                          <Typography
                            variant="h5"
                            sx={{
                              color: isNewCall
                                ? "rgba(255,255,255,0.8)"
                                : "#666",
                              mb: 2,
                              fontSize: {
                                xs: "1rem",
                                md: "1.25rem",
                                lg: "1.5rem",
                              },
                            }}
                          >
                            Placa do Veículo
                          </Typography>
                          <Typography
                            sx={{
                              fontWeight: "bold",
                              fontFamily: "monospace",
                              color: isNewCall ? "white" : "#1a237e",
                              fontSize: "clamp(1.2rem, 4vw, 2.5rem)",
                              lineHeight: 1.2,
                              wordBreak: "break-all",
                              overflow: "hidden",
                            }}
                          >
                            {agendamentoAtual.veiculo?.placaVeiculo || "N/A"}
                          </Typography>
                        </CardContent>
                      </Card>

                      <Card
                        elevation={isNewCall ? 0 : 6}
                        sx={{
                          borderRadius: 4,
                          background: isNewCall
                            ? "rgba(255, 255, 255, 0.2)"
                            : "linear-gradient(135deg, #f3e5f5 0%, #e1bee7 100%)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          minHeight: "180px",
                        }}
                      >
                        <CardContent
                          sx={{ p: 4, textAlign: "center", width: "100%" }}
                        >
                          <Avatar
                            sx={{
                              width: { xs: 80, md: 100, lg: 120 },
                              height: { xs: 80, md: 100, lg: 120 },
                              bgcolor: isNewCall
                                ? "rgba(255,255,255,0.3)"
                                : "#7b1fa2",
                              mx: "auto",
                              mb: 3,
                            }}
                          >
                            <LocationIcon
                              sx={{ fontSize: { xs: 40, md: 50, lg: 60 } }}
                            />
                          </Avatar>
                          <Typography
                            variant="h5"
                            sx={{
                              color: isNewCall
                                ? "rgba(255,255,255,0.8)"
                                : "#666",
                              mb: 2,
                              fontSize: {
                                xs: "1rem",
                                md: "1.25rem",
                                lg: "1.5rem",
                              },
                            }}
                          >
                            Local Designado
                          </Typography>
                          <Typography
                            sx={{
                              fontWeight: "bold",
                              color: isNewCall ? "white" : "#1a237e",
                              fontSize: "clamp(1.2rem, 4vw, 2.5rem)",
                              lineHeight: 1.2,
                              wordBreak: "break-word",
                              overflow: "hidden",
                            }}
                          >
                            {agendamentoAtual.idcLocal
                              ? `Local ${agendamentoAtual.idcLocal}`
                              : "N/A"}
                          </Typography>
                        </CardContent>
                      </Card>
                    </Box>
                  </Box>
                </Box>
              </Box>
            ) : (
              <Box
                sx={{
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                  p: { xs: 3, md: 4, lg: 6 },
                }}
              >
                <ScheduleIcon
                  sx={{
                    fontSize: { xs: 120, md: 150, lg: 200 },
                    color: "#bdbdbd",
                    mb: { xs: 2, md: 3, lg: 4 },
                  }}
                />
                <Typography
                  sx={{
                    fontWeight: "bold",
                    color: "#666",
                    mb: { xs: 2, md: 3 },
                    textAlign: "center",
                    fontSize: "clamp(1.5rem, 4vw, 3rem)",
                  }}
                >
                  Aguardando Chamadas
                </Typography>
                <Typography
                  sx={{
                    color: "#999",
                    textAlign: "center",
                    fontSize: "clamp(1rem, 2.5vw, 2rem)",
                  }}
                >
                  Nenhuma chamada em atendimento
                </Typography>
              </Box>
            )}
          </Paper>
        </Fade>
      </Box>

      <Box
        sx={{
          width: { xs: 450, md: 550, lg: 600 },
          display: "flex",
          flexDirection: "column",
          p: 2,
          gap: 2,
        }}
      >
        <Paper
          elevation={6}
          sx={{
            p: 4,
            borderRadius: 3,
            background: "linear-gradient(135deg, #ffffff 0%, #f5f5f5 100%)",
            textAlign: "center",
          }}
        >
          <Typography
            component="div"
            sx={{
              fontWeight: "bold",
              color: "#1a237e",
              mb: 2,
              fontSize: "clamp(2rem, 4vw, 3rem)",
            }}
          >
            {formatTime(currentTime)}
          </Typography>
          <Typography
            sx={{
              color: "#3f51b5",
              fontSize: "clamp(1rem, 2vw, 1.5rem)",
            }}
          >
            {formatDate(currentTime)}
          </Typography>
        </Paper>

        <Paper
          elevation={8}
          sx={{
            flex: 1,
            borderRadius: 3,
            overflow: "hidden",
            background: "linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Box
            sx={{
              background: "linear-gradient(135deg, #1976d2 0%, #1565c0 100%)",
              p: 3,
              textAlign: "center",
            }}
          >
            <Typography
              sx={{
                fontWeight: "bold",
                color: "white",
                fontSize: "clamp(1.4rem, 3vw, 2.5rem)",
              }}
            >
              Últimas Chamadas
            </Typography>
          </Box>

          <Box sx={{ p: 2, flex: 1, overflowY: "auto" }}>
            {agendamentos.length > 0 ? (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                {agendamentos
                  .slice()
                  .reverse()
                  .map((agendamento, index) => (
                    <Fade
                      key={agendamento.idcAgendamento}
                      in={true}
                      timeout={300 + index * 50}
                    >
                      <Card
                        elevation={
                          agendamento.idcAgendamento ===
                          agendamentoAtual?.idcAgendamento
                            ? 8
                            : 3
                        }
                        sx={{
                          borderRadius: 3,
                          border:
                            agendamento.idcAgendamento ===
                            agendamentoAtual?.idcAgendamento
                              ? "3px solid #4CAF50"
                              : "1px solid #e0e0e0",
                          background:
                            agendamento.idcAgendamento ===
                            agendamentoAtual?.idcAgendamento
                              ? "linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%)"
                              : "white",
                          transition: "all 0.3s ease-in-out",
                          "&:hover": {
                            transform: "translateY(-2px)",
                            boxShadow: 6,
                          },
                        }}
                      >
                        <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: 2,
                            }}
                          >
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 2,
                                flex: 1,
                                minWidth: 0,
                              }}
                            >
                              <Avatar
                                sx={{
                                  width: 45,
                                  height: 45,
                                  bgcolor: "#1976d2",
                                }}
                              >
                                <PersonIcon sx={{ fontSize: 26 }} />
                              </Avatar>
                              <Typography
                                variant="h5"
                                sx={{
                                  fontWeight: "bold",
                                  color: "#1a237e",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap",
                                  fontSize: "clamp(1.1rem, 2.8vw, 1.6rem)",
                                }}
                              >
                                {agendamento.motorista?.nomeMotorista || "N/A"}
                              </Typography>
                            </Box>
                            <Box
                              sx={{
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "flex-end",
                                gap: 0.5,
                              }}
                            >
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 1,
                                }}
                              >
                                <CarIcon sx={{ fontSize: 20, color: "#666" }} />
                                <Typography
                                  variant="h6"
                                  sx={{
                                    fontFamily: "monospace",
                                    fontWeight: "bold",
                                    color: "#333",
                                    fontSize: "clamp(0.9rem, 2vw, 1.2rem)",
                                  }}
                                >
                                  {agendamento.veiculo?.placaVeiculo || "N/A"}
                                </Typography>
                              </Box>

                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 1,
                                }}
                              >
                                <ScheduleIcon
                                  sx={{ fontSize: 18, color: "#666" }}
                                />
                                <Typography
                                  variant="body1"
                                  sx={{
                                    color: "#1976d2",
                                    fontWeight: "bold",
                                    fontSize: "clamp(0.8rem, 1.8vw, 1rem)",
                                  }}
                                >
                                  {agendamento.dataInicioAtendimento
                                    ? formatTime(
                                        new Date(
                                          agendamento.dataInicioAtendimento,
                                        ),
                                      )
                                    : "N/A"}
                                </Typography>
                              </Box>

                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 1,
                                }}
                              >
                                <LocationIcon
                                  sx={{ fontSize: 18, color: "#666" }}
                                />
                                <Typography
                                  variant="body1"
                                  sx={{
                                    color: "#666",
                                    fontWeight: "medium",
                                    fontSize: "clamp(0.8rem, 1.8vw, 1rem)",
                                  }}
                                >
                                  {agendamento.local
                                    ? agendamento.local.nomeLocal
                                    : "N/A"}
                                </Typography>
                              </Box>
                            </Box>
                          </Box>
                        </CardContent>
                      </Card>
                    </Fade>
                  ))}
              </Box>
            ) : !loading ? (
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  height: "100%",
                  color: "#999",
                }}
              >
                <ScheduleIcon sx={{ fontSize: { xs: 60, md: 80 }, mb: 3 }} />
                <Typography
                  sx={{
                    textAlign: "center",
                    fontSize: "clamp(1rem, 2vw, 1.5rem)",
                  }}
                >
                  Nenhum agendamento encontrado
                </Typography>
              </Box>
            ) : null}
          </Box>
        </Paper>
      </Box>
    </Box>
  );
};

export default PaginaChamadas;
