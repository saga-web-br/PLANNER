import { Person, ArrowForward } from "@mui/icons-material";
import { Box, Typography, Paper, Button } from "@mui/material";
import { formatTime, formatDate, LogoTexto } from "./Globals";
import { getSite } from "../../services/siteService";
import { useEffect, useState } from "react";
import { girar } from "../../services/globals";
import { BASE_URL } from "../../services/api";

interface PaginaInicioProps {
  currentTime: Date;
  setCurrentPage: (page: string) => void;
}

export const PaginaInicio = ({
  currentTime,
  setCurrentPage,
}: PaginaInicioProps) => {
  const [carregando, setCarregando] = useState(true);
  const [backgroundUrl, setBackgroundUrl] = useState("");

  useEffect(() => {
    const carregarSite = async () => {
      try {
        const site = await getSite();
        if (site?.urlImagemTotem) {
          const fullUrl = site.urlImagemTotem.startsWith("http")
            ? site.urlImagemTotem
            : `${BASE_URL}${site.urlImagemTotem}`;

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
          right: 0,
          p: { xs: 2, md: 3 },
          zIndex: 10,
          textAlign: "right",
        }}
      >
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

      <Box sx={{ textAlign: "center", mb: { xs: 3, md: 4 } }}>
        <Typography
          variant="h1"
          sx={{
            fontWeight: "bold",
            color: "white",
            mb: { xs: 2, md: 3 },
            fontSize: { xs: "2.5rem", sm: "3rem", md: "4rem" },
            textShadow: "2px 2px 4px rgba(0,0,0,0.5)",
          }}
        >
          Sistema de Agendamentos
        </Typography>

        <Paper
          elevation={9}
          sx={{
            background: "rgba(255,255,255,0.2)",
            backdropFilter: "blur(12px)",
            borderRadius: "25px",
            p: { xs: 3, md: 5 },
            mb: { xs: 2, md: 3 },
            minWidth: { xs: "90%", sm: "450px", md: "550px" },
          }}
        >
          <Typography
            variant="h2"
            sx={{
              fontWeight: "bold",
              color: "white",
              mb: 2,
              fontSize: { xs: "2.8rem", sm: "3.5rem", md: "5rem" },
              letterSpacing: "2px",
              textShadow: "1px 1px 2px rgba(0,0,0,0.3)",
            }}
          >
            {formatTime(currentTime)}
          </Typography>

          <Typography
            variant="h4"
            sx={{
              color: "rgba(255,255,255,0.95)",
              fontSize: { xs: "1.2rem", sm: "1.4rem", md: "1.8rem" },
              textShadow: "1px 1px 2px rgba(0,0,0,0.3)",
            }}
          >
            {formatDate(currentTime)}
          </Typography>
        </Paper>
      </Box>

      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: { xs: 2, sm: 3 },
          width: "100%",
          maxWidth: { xs: "90%", sm: "500px", md: "600px" },
        }}
      >
        <Button
          onClick={() => setCurrentPage("identificacao")}
          variant="contained"
          size="large"
          sx={{
            backgroundColor: "white",
            color: "#1976d2",
            fontWeight: "bold",
            py: { xs: 3, md: 4 },
            px: { xs: 3, md: 4 },
            borderRadius: "20px",
            fontSize: { xs: "1.2rem", md: "1.8rem" },
            flex: 1,
            "&:hover": {
              backgroundColor: "#f0f0f0",
              transform: "scale(1.03)",
            },
            transition: "all 0.25s ease-in-out",
            boxShadow: "0 6px 15px rgba(0,0,0,0.2)",
            minHeight: { xs: "80px", md: "100px" },
          }}
          startIcon={
            <Person sx={{ fontSize: { xs: "2rem", md: "3rem" } + " !important" }} />
          }
          endIcon={
            <ArrowForward sx={{ fontSize: { xs: "2rem", md: "3rem" } + " !important" }} />
          }
        >
          INICIAR ATENDIMENTO
        </Button>
      </Box>
    </Box>
  );
};
