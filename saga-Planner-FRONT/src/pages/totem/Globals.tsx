/* eslint-disable react-refresh/only-export-components */
import { Typography } from "@mui/material";
import { nomeEmpresa } from "../../services/globals";

export const LogoTexto = () => {
  return (
    <Typography
      variant="h6"
      component="div"
      sx={{
        color: "white",
        fontWeight: "bold",
        textShadow: "1px 1px 4px rgba(0,0,0,0.7)",
        fontSize: { xs: "0.9rem", sm: "1.1rem", md: "1.2rem" },
        lineHeight: 1.2,
        textAlign: "right",
      }}
    >
      {nomeEmpresa}
    </Typography>
  );
};

export const getSituacaoConfig = (situacao: number) => {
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

export const formatDate = (date: Date) => {
  return date.toLocaleDateString("pt-BR", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

export const formatTime = (date: Date) => {
  return date.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
};

export const formatarIdentificacao = (valor: string): string => {
  const valorLimpo = valor.replace(/[^A-Za-z0-9]/g, "").toUpperCase();

  if (/^\d+$/.test(valorLimpo)) {
    if (valorLimpo.length <= 9) return valorLimpo;
    return valorLimpo.slice(0, 9) + "-" + valorLimpo.slice(9, 11);
  }

  let placa = valorLimpo.slice(0, 7);

  if (placa.length > 3) {
    placa = placa.slice(0, 3) + "-" + placa.slice(3);
  }

  return placa;
};

export const detectarTipoIdentificacao = (valorFormatado: string) => {
  const valorLimpoDigitos = valorFormatado.replace(/\D/g, "");

  if (
    /^[0-9]{9,11}$/.test(valorLimpoDigitos) &&
    !/[A-Za-z]/.test(valorFormatado)
  ) {
    return { tipo: "cnh", endpoint: "porMotorista" };
  }

  const placaComHifenRegex = /^[A-Z]{3}-[0-9][A-Z0-9][0-9]{2}$/i;
  const placaMercosulSemHifenRegex = /^[A-Z]{3}[0-9][A-Z][0-9]{2}$/i;

  if (
    placaComHifenRegex.test(valorFormatado) ||
    placaMercosulSemHifenRegex.test(valorFormatado)
  ) {
    return { tipo: "placa", endpoint: "porVeiculo" };
  }

  return null;
};
