import { CheckCircle, Place, ArrowBack } from "@mui/icons-material";
import { Box, Paper, Typography, Button } from "@mui/material";
import { LocalDTO } from "../../interfaces/agendamento";
import { LogoTexto, formatTime } from "./Globals";
import { useEffect, useState } from "react";

interface PaginaCheckinSucessoProps {
  localAtendimento: LocalDTO | null;
  handleVoltarInicio: () => void;
}

export const PaginaCheckinSucesso = ({
  localAtendimento,
  handleVoltarInicio,
}: PaginaCheckinSucessoProps) => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        p: { xs: 2, sm: 3, md: 4 },
        textAlign: "center",
        fontFamily: "'Roboto', sans-serif",
        position: "relative",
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

      <Paper
        elevation={10}
        sx={{
          p: { xs: 3, md: 5 },
          borderRadius: "25px",
          background: "rgba(255,255,255,0.95)",
          backdropFilter: "blur(8px)",
          maxWidth: "600px",
          width: "100%",
        }}
      >
        <CheckCircle
          sx={{
            fontSize: { xs: "3.5rem", md: "5rem" },
            color: "#00897b",
            mb: 2,
          }}
        />
        <Typography
          variant="h3"
          sx={{
            fontWeight: "bold",
            color: "#004d40",
            mb: 1,
            fontSize: { xs: "1.8rem", sm: "2.2rem", md: "2.8rem" },
          }}
        >
          Check-in Confirmado!
        </Typography>
        <Typography
          variant="h5"
          sx={{
            color: "#00695c",
            mb: 3,
            fontSize: { xs: "1.1rem", sm: "1.3rem", md: "1.5rem" },
          }}
        >
          Por favor, dirija-se ao local indicado:
        </Typography>
        <Box
          sx={{
            my: { xs: 3, md: 4 },
            p: { xs: 2, md: 3 },
            border: "2px dashed #00897b",
            borderRadius: "15px",
            backgroundColor: "#e0f2f1",
          }}
        >
          <Place sx={{ fontSize: "3rem", color: "#00796b", mb: 1 }} />
          <Typography
            variant="h4"
            sx={{
              fontWeight: "bold",
              color: "#004d40",
              fontSize: { xs: "1.5rem", md: "2.2rem" },
            }}
          >
            {localAtendimento?.nomeLocal}
          </Typography>
          <Typography variant="body1" sx={{ color: "#00695c", mt: 0.5 }}>
            Código do Local: {localAtendimento?.codigoLocal}
          </Typography>
        </Box>
        <Button
          onClick={handleVoltarInicio}
          variant="contained"
          size="large"
          startIcon={<ArrowBack />}
          sx={{
            backgroundColor: "#00695c",
            color: "white",
            fontWeight: "bold",
            py: 1.5,
            px: { xs: 4, md: 6 },
            borderRadius: "12px",
            fontSize: { xs: "1rem", md: "1.2rem" },
            mt: { xs: 2, md: 3 },
            "&:hover": { backgroundColor: "#004d40", transform: "scale(1.02)" },
            transition: "all 0.2s ease-in-out",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
          }}
        >
          Voltar ao Início
        </Button>
        <Typography
          variant="caption"
          display="block"
          sx={{ color: "#00796b", mt: 2 }}
        >
          Você será redirecionado em 30 segundos.
        </Typography>
      </Paper>
    </Box>
  );
};
