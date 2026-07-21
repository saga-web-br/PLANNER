import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  SelectChangeEvent,
  FormControlLabel,
  Switch,
} from "@mui/material";
import { ITransportadora } from "../../../interfaces/veiculo";
import { formatarIdentificacao } from "../../totem/Globals";
import { t } from "i18next";

export interface IMotorista {
  idcMotorista?: number;
  nomeMotorista: string;
  cpf: string;
  dataCriacao?: Date;
  numeroCelular1?: string;
  numeroCelular2?: string;
  email?: string;
  carteiraHabilitacao?: string;
  observacao?: string;
  descricaoCarteiraHabilitacao?: string;
  dataValidade?: string;
  isAtividade?: boolean;
  idcTransportadora?: number;
  nomeTransportadora?: string;
  codigoAtivo?: number;
}

// eslint-disable-next-line react-refresh/only-export-components
export const initialMotoristaState: IMotorista = {
  nomeMotorista: "",
  cpf: "",
  numeroCelular1: "",
  numeroCelular2: "",
  email: "",
  carteiraHabilitacao: "",
  descricaoCarteiraHabilitacao: "",
  dataValidade: new Date().toISOString().split("T")[0],
  isAtividade: true,
  observacao: "",
  nomeTransportadora: "",
  idcTransportadora: undefined,
  dataCriacao: undefined,
};

interface MotoristaModalProps {
  open: boolean;
  onClose: () => void;
  motorista: IMotorista;
  isEditing: boolean;
  transportadoras: ITransportadora[];
  onSubmit: (motorista: IMotorista) => Promise<void>;
}

const MotoristaModal: React.FC<MotoristaModalProps> = ({
  open,
  onClose,
  motorista,
  isEditing,
  transportadoras,
  onSubmit,
}) => {
  const [currentMotorista, setCurrentMotorista] = useState<IMotorista>(motorista);

  useEffect(() => {
    setCurrentMotorista(motorista);
  }, [motorista]);

  function formatarCPF(cpf: string): string {
    cpf = cpf.replace(/\D/g, "");
    cpf = cpf.substring(0, 11);
    return cpf
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  }

  function formatPhoneNumber(value: string): string {
    const cleaned = value.replace(/\D/g, "");

    if (cleaned.length <= 2) return `(${cleaned}`;
    if (cleaned.length <= 7)
      return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2)}`;
    if (cleaned.length <= 11)
      return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(
        7
      )}`;

    return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(
      7,
      11
    )}`;
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;

    let newValue = value;

    if (name === "numeroCelular1" || name === "numeroCelular2") {
      newValue = formatPhoneNumber(value);
    }

    if (name === "cpf") {
      newValue = formatarCPF(value);
    }

    if (name === "carteiraHabilitacao") {
      newValue = formatarIdentificacao(value);
    }

    setCurrentMotorista((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : newValue,
    }));
  };

  const handleSelectChange = (e: SelectChangeEvent<number | string>) => {
    const { name, value } = e.target;
    setCurrentMotorista((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    await onSubmit(currentMotorista);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          m: { xs: 1, sm: 2 },
          width: { xs: "calc(100% - 16px)", sm: "calc(100% - 32px)" },
          maxWidth: "800px",
        },
      }}
    >
      <DialogTitle
        sx={{
          fontSize: "1.5rem",
          fontWeight: "bold",
          color: "#1976d2",
          textAlign: "center",
          backgroundColor: "#f5f5f5",
          borderBottom: "1px solid #ddd",
          paddingY: 2,
          borderTopLeftRadius: "12px",
          borderTopRightRadius: "12px",
        }}
      >
        {isEditing ? t("tela_motorista.editar_motorista") : t("tela_motorista.cadastrar_motorista")}
      </DialogTitle>
      <DialogContent>
        <Box
          component="form"
          display="flex"
          flexDirection="column"
          gap={2}
          mt={2}
        >
          <Box display="flex" flexWrap="wrap" gap={2}>
            <TextField
              name="nomeMotorista"
              label={t("tela_motorista.form.nome")}
              value={currentMotorista.nomeMotorista}
              onChange={handleInputChange}
              sx={{ flex: { xs: "1 1 100%", sm: "1 1 300px" } }}
              required
            />
            <TextField
              name="cpf"
              label={t("tela_motorista.form.cpf")}
              value={currentMotorista.cpf}
              onChange={handleInputChange}
              sx={{ flex: { xs: "1 1 100%", sm: "1 1 200px" } }}
              required
            />
          </Box>

          <Box display="flex" flexWrap="wrap" gap={2}>
            <TextField
              name="email"
              label={t("tela_motorista.form.email")}
              type="email"
              value={currentMotorista.email || ""}
              onChange={handleInputChange}
              sx={{ flex: { xs: "1 1 100%", sm: "1 1 300px" } }}
            />
            <FormControl sx={{ flex: { xs: "1 1 100%", sm: "1 1 200px" } }}>
              <InputLabel>Transportadora *</InputLabel>
              <Select
                name="idcTransportadora"
                value={currentMotorista.idcTransportadora || ""}
                onChange={handleSelectChange}
                label={t("tela_motorista.form.transportadora")}
                required
              >
                {transportadoras.map((item) => (
                  <MenuItem
                    key={item.idcTransportadora}
                    value={item.idcTransportadora}
                  >
                    {item.nomeTransportadora}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          <Box display="flex" flexWrap="wrap" gap={2}>
            <TextField
              name="numeroCelular1"
              label={t("tela_motorista.form.telefone_principal")}
              value={currentMotorista.numeroCelular1 || ""}
              onChange={handleInputChange}
              sx={{ flex: { xs: "1 1 100%", sm: "1 1 200px" } }}
            />
            <TextField
              name="numeroCelular2"
              label={t("tela_motorista.form.telefone_secundario")}
              value={currentMotorista.numeroCelular2 || ""}
              onChange={handleInputChange}
              sx={{ flex: { xs: "1 1 100%", sm: "1 1 200px" } }}
            />
          </Box>

          <Box display="flex" flexWrap="wrap" gap={2}>
            <TextField
              name="carteiraHabilitacao"
              label={t("tela_motorista.form.cnh")}
              value={currentMotorista.carteiraHabilitacao || ""}
              onChange={handleInputChange}
              sx={{ flex: { xs: "1 1 100%", sm: "1 1 200px" } }}
              required
            />
            <TextField
              name="descricaoCarteiraHabilitacao"
              label={t("tela_motorista.form.categoria_cnh")}
              value={currentMotorista.descricaoCarteiraHabilitacao || ""}
              onChange={handleInputChange}
              required
              sx={{ flex: { xs: "1 1 100%", sm: "1 1 150px" } }}
            />
            <TextField
              name="dataValidade"
              label={t("tela_motorista.form.validade_cnh")}
              type="date"
              value={currentMotorista.dataValidade || ""}
              onChange={handleInputChange}
              required
              InputLabelProps={{ shrink: true }}
              sx={{ flex: { xs: "1 1 100%", sm: "1 1 180px" } }}
            />
          </Box>

          <Box display="flex" flexWrap="wrap" gap={2} alignItems="flex-start">
            <TextField
              name="observacao"
              label={t("tela_motorista.form.observacao")}
              value={currentMotorista.observacao || ""}
              onChange={handleInputChange}
              multiline
              rows={3}
              sx={{ flex: { xs: "1 1 100%", sm: "1 1 300px" } }}
            />
            <Box sx={{ 
              flex: { xs: "1 1 100%", sm: "0 0 auto" },
              display: "flex",
              alignItems: "center",
              justifyContent: { xs: "center", sm: "flex-start" },
              mt: { xs: 0, sm: 1 },
            }}>
              <FormControlLabel
                control={
                  <Switch
                    name="isAtividade"
                    checked={currentMotorista.isAtividade || false}
                    onChange={handleInputChange}
                    color="primary"
                  />
                }
                label={t("tela_motorista.form.ativo")}
                labelPlacement="start"
                sx={{ m: 0 }}
              />
            </Box>
          </Box>
        </Box>
      </DialogContent>
      <DialogActions sx={{ p: { xs: 2, sm: 3 }, gap: 1 }}>
        <Button
          onClick={onClose}
          color="secondary"
          sx={{ flex: { xs: "1 1 120px", sm: "0 0 auto" } }}
        >
          Cancelar
        </Button>
        <Button
          onClick={handleSubmit}
          color="primary"
          variant="contained"
          sx={{ flex: { xs: "1 1 120px", sm: "0 0 auto" } }}
        >
          {isEditing ? t("tela_motorista.form.atualizar") : t("tela_motorista.form.salvar")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default MotoristaModal;