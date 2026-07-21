import { ArrowBack, Person, CheckCircle } from "@mui/icons-material";
import {
  Box,
  IconButton,
  Typography,
  Paper,
  TextField,
  Container,
  Button,
} from "@mui/material";
import { formatarIdentificacao, formatTime, LogoTexto } from "./Globals";
import { getSite } from "../../services/siteService";
import { girar } from "../../services/globals";
import { BASE_URL } from "../../services/api";
import { useEffect, useState } from "react";

type PaginaIdentificacaoProps = {
  currentTime: Date;
  handleVoltarInicio: () => void;
  identificacao: string;
  setIdentificacao: (value: string) => void;
  buscarAgendamento: () => void;
  loading: boolean;
};

export const PaginaIdentificacao = ({
  currentTime,
  handleVoltarInicio,
  identificacao,
  setIdentificacao,
  buscarAgendamento,
  loading,
}: PaginaIdentificacaoProps) => {
  const [carregando, setCarregando] = useState(true);
  const [backgroundUrl, setBackgroundUrl] = useState("");

  useEffect(() => {
    const carregarSite = async () => {
      try {
        const site = await getSite();
        if (site?.urlImagemTotem2) {
          const fullUrl = site.urlImagemTotem2.startsWith("http")
            ? site.urlImagemTotem2
            : `${BASE_URL}${site.urlImagemTotem2}`;

          setBackgroundUrl(fullUrl);
        }
      } catch (error) {
        console.error("Erro ao carregar site:", error);
      } finally {
        setCarregando(false);
      }
    };

    carregarSite();
  }, []);

  if (carregando) {
    return (
      <Box
        position="fixed"
        top={0}
        left={0}
        width="100vw"
        height="100vh"
        zIndex={9999}
        display="flex"
        justifyContent="center"
        alignItems="center"
        sx={{
          backgroundColor: "rgba(255, 255, 255, 0.4)",
          backdropFilter: "blur(3px)",
        }}
      >
        <Box
          component="img"
          src="/logo.png"
          alt="Carregando..."
          sx={{
            width: 100,
            height: 100,
            animation: `${girar} 2s linear infinite`,
          }}
        />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        position: "relative",
        minHeight: "100vh",
        backgroundImage: backgroundUrl
          ? `url(${backgroundUrl})`
          : "linear-gradient(135deg, rgba(25,118,210,0.4) 0%, rgba(21,101,192,0.4) 100%)",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        p: { xs: 2, sm: 3, md: 4 },
        fontFamily: "'Roboto', sans-serif",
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
          onClick={handleVoltarInicio}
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
          maxWidth="sm"
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Paper
            elevation={12}
            sx={{
              borderRadius: "25px",
              p: { xs: 3, md: 5 },
              width: "100%",
              textAlign: "center",
              backgroundColor: "rgba(255, 255, 255, 0.95)",
              backdropFilter: "blur(5px)",
            }}
          >
            <Person
              sx={{
                fontSize: { xs: "2.5rem", md: "4rem" },
                color: "#4caf50",
                mb: { xs: 1, md: 2 },
              }}
            />
            <Typography
              variant="h3"
              sx={{
                fontWeight: "bold",
                color: "#333",
                mb: 1,
                fontSize: { xs: "1.5rem", md: "2.5rem" },
              }}
            >
              Identificação
            </Typography>
            <Typography
              variant="h5"
              sx={{
                color: "#555",
                mb: { xs: 3, md: 4 },
                fontSize: { xs: "1rem", md: "1.25rem" },
              }}
            >
              Digite sua CNH ou placa do veículo
            </Typography>
            <TextField
              value={identificacao}
              onChange={(e) => {
                const valorFormatado = formatarIdentificacao(e.target.value);
                setIdentificacao(valorFormatado);
              }}
              placeholder="CNH ou Placa (Ex: ABC-1234)"
              inputProps={{
                style: {
                  textAlign: "center",
                  fontSize: "1.8rem",
                  fontWeight: 500,
                  letterSpacing: "1px",
                },
                maxLength: 12,
              }}
              sx={{
                width: "100%",
                mb: { xs: 3, md: 4 },
                "& .MuiOutlinedInput-root": {
                  borderRadius: "12px",
                  "& fieldset": { borderWidth: "2px", borderColor: "#ccc" },
                  "&:hover fieldset": { borderColor: "#4caf50" },
                  "&.Mui-focused fieldset": {
                    borderColor: "#388e3c",
                    boxShadow: "0 0 0 2px rgba(76, 175, 80, 0.3)",
                  },
                },
                "& .MuiOutlinedInput-input": { py: 2.5, px: 2 },
              }}
            />
            <Button
              onClick={buscarAgendamento}
              disabled={identificacao.length < 7 || loading}
              variant="contained"
              size="large"
              sx={{
                backgroundColor: "#4caf50",
                fontWeight: "bold",
                py: 2,
                px: 4,
                borderRadius: "12px",
                fontSize: { xs: "1.1rem", md: "1.5rem" },
                width: "100%",
                "&:hover": {
                  backgroundColor: "#388e3c",
                  transform: "scale(1.01)",
                },
                "&:disabled": { backgroundColor: "#bdbdbd", color: "#757575" },
                transition: "all 0.2s ease-in-out",
                boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
              }}
              startIcon={
                <CheckCircle
                  sx={{
                    fontSize: { xs: "1.8rem", md: "2.2rem" } + " !important",
                  }}
                />
              }
            >
              {loading ? "BUSCANDO..." : "CONFIRMAR"}
            </Button>
          </Paper>
        </Container>
      </Box>
    </Box>
  );
};
