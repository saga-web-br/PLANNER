import {
  ArrowBack,
  CheckCircle,
  LocalShipping,
  Inventory,
} from "@mui/icons-material";
import {
  Box,
  IconButton,
  Typography,
  Paper,
  Chip,
  CardContent,
  Container,
  Card,
  Button,
} from "@mui/material";
import { AgendamentoResponseDTO } from "../../interfaces/agendamento";
import { formatTime, getSituacaoConfig, LogoTexto } from "./Globals";

type PaginaConfirmacaoProps = {
  currentTime: Date;
  setCurrentPage: (page: string) => void;
  agendamentoSelecionado: AgendamentoResponseDTO | null;
  handleCheckIn: () => void;
  loading: boolean;
};

export const PaginaConfirmacao = ({
  currentTime,
  setCurrentPage,
  agendamentoSelecionado,
  handleCheckIn,
  loading,
}: PaginaConfirmacaoProps) => {
  if (!agendamentoSelecionado) return null;

  const situacao = getSituacaoConfig(
    agendamentoSelecionado.situacaoAgendamento,
  );
  const totalVolumes =
    agendamentoSelecionado.ordens?.reduce(
      (sum, ordem) => sum + ordem.numeroVolume,
      0,
    ) || 0;
  const totalPeso =
    agendamentoSelecionado.ordens?.reduce(
      (sum, ordem) => sum + ordem.peso,
      0,
    ) || 0;

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        fontFamily: "'Roboto', sans-serif",
        position: "relative",
      }}
    >
      <Box
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          p: { xs: 2, md: 3 },
          zIndex: 10,
        }}
      >
        <IconButton
          onClick={() => setCurrentPage("identificacao")}
          sx={{
            backgroundColor: "rgba(255,255,255,0.2)",
            color: "white",
            p: 1.5,
            "&:hover": { backgroundColor: "rgba(255,255,255,0.3)" },
          }}
        >
          <ArrowBack sx={{ fontSize: "1.8rem" }} />
        </IconButton>
        <Box sx={{ textAlign: "right" }}>
          <LogoTexto />
          <Typography
            variant="h4"
            sx={{
              color: "white",
              fontWeight: "bold",
              fontSize: { xs: "1.3rem", md: "1.8rem" },
              textShadow: "1px 1px 3px rgba(0,0,0,0.4)",
            }}
          >
            {formatTime(currentTime)}
          </Typography>
        </Box>
      </Box>

      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          p: { xs: 2, md: 3 },
        }}
      >
        <Container
          maxWidth="md"
          sx={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <Paper
            elevation={12}
            sx={{
              borderRadius: "25px",
              p: { xs: 2, sm: 3, md: 4 },
              backgroundColor: "rgba(255, 255, 255, 0.98)",
              backdropFilter: "blur(3px)",
              display: "flex",
              flexDirection: "column",
              gap: { xs: 2, md: 3 },
            }}
          >
            <Box sx={{ textAlign: "center" }}>
              <CheckCircle
                sx={{
                  fontSize: { xs: "2.5rem", md: "3.5rem" },
                  color: "#9c27b0",
                  mb: 1,
                }}
              />
              <Typography
                variant="h4"
                sx={{
                  fontWeight: "bold",
                  color: "#333",
                  fontSize: { xs: "1.4rem", md: "2rem" },
                }}
              >
                Agendamento Encontrado
              </Typography>
              <Chip
                label={situacao.text}
                sx={{
                  backgroundColor: situacao.bgColor,
                  color: situacao.color,
                  fontWeight: "bold",
                  fontSize: { xs: "0.8rem", md: "0.9rem" },
                  py: 1.5,
                  px: 1.5,
                  height: "auto",
                  mt: 1,
                  borderRadius: "8px",
                }}
              />
            </Box>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                gap: { xs: 2, md: 3 },
              }}
            >
              <Card
                elevation={2}
                sx={{ borderRadius: "12px", p: { xs: 1.5, md: 2 } }}
              >
                <CardContent>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: "bold",
                      color: "#444",
                      fontSize: { xs: "1.1rem", md: "1.2rem" },
                      mb: 1.5,
                    }}
                  >
                    Agendamento
                  </Typography>
                  <Box
                    sx={{
                      "& > div": {
                        mb: 0.8,
                        fontSize: { xs: "0.9rem", md: "1rem" },
                      },
                    }}
                  >
                    <Box>
                      <strong>Código:</strong>{" "}
                      {agendamentoSelecionado.codigoAgendamento}
                    </Box>
                    <Box>
                      <strong>Data/Hora:</strong>{" "}
                      {new Date(agendamentoSelecionado.data).toLocaleString(
                        "pt-BR",
                      )}
                    </Box>
                    <Box>
                      <strong>Tipo:</strong>{" "}
                      {agendamentoSelecionado.ordens?.[0].tipoOperacaoNome}
                    </Box>
                    {agendamentoSelecionado.observacao && (
                      <Box>
                        <strong>Observação:</strong>{" "}
                        {agendamentoSelecionado.observacao}
                      </Box>
                    )}
                  </Box>
                </CardContent>
              </Card>
              <Card
                elevation={2}
                sx={{ borderRadius: "12px", p: { xs: 1.5, md: 2 } }}
              >
                <CardContent>
                  <Box sx={{ display: "flex", alignItems: "center", mb: 1.5 }}>
                    <LocalShipping
                      sx={{ fontSize: "1.8rem", color: "#9c27b0", mr: 1 }}
                    />
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: "bold",
                        color: "#444",
                        fontSize: { xs: "1.1rem", md: "1.2rem" },
                      }}
                    >
                      Veículo
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      "& > div": {
                        mb: 0.8,
                        fontSize: { xs: "0.9rem", md: "1rem" },
                      },
                    }}
                  >
                    <Box>
                      <strong>Motorista:</strong>{" "}
                      {agendamentoSelecionado.motorista?.nomeMotorista || "N/A"}
                    </Box>
                    <Box>
                      <strong>Placa:</strong>{" "}
                      {agendamentoSelecionado.veiculo?.placaVeiculo || "N/A"}
                    </Box>
                    <Box>
                      <strong>Modelo:</strong>{" "}
                      {agendamentoSelecionado.veiculo?.nomeModeloVeiculo ||
                        "N/A"}
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Box>
            <Card
              elevation={2}
              sx={{ borderRadius: "12px", p: { xs: 1.5, md: 2 } }}
            >
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", mb: 1.5 }}>
                  <Inventory
                    sx={{ fontSize: "1.8rem", color: "#9c27b0", mr: 1 }}
                  />
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: "bold",
                      color: "#444",
                      fontSize: { xs: "1.1rem", md: "1.2rem" },
                    }}
                  >
                    Resumo da Carga
                  </Typography>
                </Box>
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: { xs: "column", sm: "row" },
                    gap: { xs: 1.5, sm: 2 },
                    justifyContent: "space-around",
                  }}
                >
                  {[
                    {
                      label: "Pedidos",
                      value: agendamentoSelecionado.ordens?.length || 0,
                      color: "#1976d2",
                    },
                    {
                      label: "Qtde. Volumes",
                      value: totalVolumes,
                      color: "#4caf50",
                    },
                    {
                      label: "Peso Total",
                      value: `${totalPeso.toLocaleString()} kg`,
                      color: "#9c27b0",
                    },
                  ].map((item) => (
                    <Paper
                      key={item.label}
                      elevation={1}
                      sx={{
                        p: 1.5,
                        textAlign: "center",
                        borderRadius: "8px",
                        flex: 1,
                        backgroundColor: "#f9f9f9",
                      }}
                    >
                      <Typography
                        variant="h5"
                        sx={{
                          fontWeight: "bold",
                          color: item.color,
                          fontSize: { xs: "1.2rem", md: "1.5rem" },
                        }}
                      >
                        {item.value}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          color: "#555",
                          fontSize: { xs: "0.8rem", md: "0.9rem" },
                        }}
                      >
                        {item.label}
                      </Typography>
                    </Paper>
                  ))}
                </Box>
              </CardContent>
            </Card>
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                gap: 2,
                mt: 2,
              }}
            >
              <Button
                onClick={handleCheckIn}
                disabled={
                  loading || agendamentoSelecionado.situacaoAgendamento === 4
                }
                variant="contained"
                size="large"
                startIcon={
                  <CheckCircle sx={{ fontSize: "1.8rem !important" }} />
                }
                sx={{
                  backgroundColor:
                    agendamentoSelecionado.situacaoAgendamento === 4
                      ? "#ffc107"
                      : "#4caf50",
                  color:
                    agendamentoSelecionado.situacaoAgendamento === 4
                      ? "#000"
                      : "#fff",
                  fontWeight: "bold",
                  borderRadius: "12px",
                  fontSize: { xs: "1rem", md: "1.1rem" },
                  flex: 1,
                  py: 1.5,
                  "&:hover": {
                    backgroundColor:
                      agendamentoSelecionado.situacaoAgendamento === 4
                        ? "#ffb300"
                        : "#388e3c",
                    transform: "scale(1.01)",
                  },
                  "&:disabled": {
                    backgroundColor: "#bdbdbd",
                    color: "#757575",
                  },
                  transition: "all 0.2s ease-in-out",
                  boxShadow: "0 3px 8px rgba(0,0,0,0.1)",
                }}
              >
                {loading
                  ? "PROCESSANDO..."
                  : agendamentoSelecionado.situacaoAgendamento === 4
                    ? "JÁ EM ATENDIMENTO"
                    : "CONFIRMAR CHECK-IN"}
              </Button>
              <Button
                onClick={() => setCurrentPage("inicio")}
                variant="outlined"
                size="large"
                sx={{
                  borderColor: "#757575",
                  color: "#757575",
                  fontWeight: "bold",
                  borderRadius: "12px",
                  fontSize: { xs: "1rem", md: "1.1rem" },
                  flex: 1,
                  py: 1.5,
                  "&:hover": {
                    borderColor: "#555",
                    backgroundColor: "rgba(0,0,0,0.04)",
                    transform: "scale(1.01)",
                  },
                  transition: "all 0.2s ease-in-out",
                }}
              >
                CANCELAR
              </Button>
            </Box>
          </Paper>
        </Container>
      </Box>
    </Box>
  );
};
