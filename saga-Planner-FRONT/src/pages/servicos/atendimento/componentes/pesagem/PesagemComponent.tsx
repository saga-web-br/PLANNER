import React from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
} from "@mui/material";
import {
  CheckCircle as CheckCircleIcon,
} from "@mui/icons-material";
import StyledPaper from "../../../../../components/StyledPaper";
import { AgendamentoResponseDTO } from "../../../../../interfaces/agendamento";

interface DadosPesagem {
  valor: string;
  observacao: string;
}

interface PesagemComponentProps {
  agendamentoEmAtendimento: AgendamentoResponseDTO;
  dadosPesagem: DadosPesagem;
  setDadosPesagem: (dados: DadosPesagem) => void;
  onFinalizar: () => void;
  loading: boolean;
}

const PesagemComponent: React.FC<PesagemComponentProps> = ({
  agendamentoEmAtendimento,
  dadosPesagem,
  setDadosPesagem,
  onFinalizar,
  loading,
}) => {
  return (
    <>
      {/* Resumo do Atendimento */}
      <StyledPaper sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: "bold", mb: 2 }}>
          📋 Resumo do Atendimento
        </Typography>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 1,
            mb: 2,
          }}
        >
          <Box>
            <Typography variant="caption" color="text.secondary">
              Veículo
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: "medium" }}>
              {agendamentoEmAtendimento.veiculo?.placaVeiculo}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              Motorista
            </Typography>
            <Typography variant="body2">
              {agendamentoEmAtendimento.motorista?.nomeMotorista}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              Código
            </Typography>
            <Typography variant="body2">
              {agendamentoEmAtendimento.codigoAgendamento}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              Rota
            </Typography>
            <Typography variant="body2">
              {agendamentoEmAtendimento.rota?.nomeRota || "N/A"}
            </Typography>
          </Box>
        </Box>
      </StyledPaper>

      {/* Formulário de Pesagem */}
      <StyledPaper sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: "bold", mb: 2 }}>
          📝 Finalizar Atendimento - Pesagem
        </Typography>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <TextField
            label="Valor"
            type="number"
            required
            fullWidth
            value={dadosPesagem.valor}
            onChange={(e) =>
              setDadosPesagem({
                ...dadosPesagem,
                valor: e.target.value,
              })
            }
            inputProps={{
              min: 0,
              step: 1,
            }}
            error={
              dadosPesagem.valor !== "" &&
              parseFloat(dadosPesagem.valor) <= 0
            }
            helperText={
              dadosPesagem.valor !== "" &&
              parseFloat(dadosPesagem.valor) <= 0
                ? "Valor deve ser maior que zero"
                : ""
            }
          />
          <TextField
            label="Observações"
            multiline
            rows={3}
            fullWidth
            value={dadosPesagem.observacao}
            onChange={(e) =>
              setDadosPesagem({
                ...dadosPesagem,
                observacao: e.target.value,
              })
            }
            placeholder="Informações adicionais sobre o atendimento..."
          />
          <Button
            variant="contained"
            color="success"
            size="large"
            fullWidth
            startIcon={<CheckCircleIcon />}
            onClick={onFinalizar}
            disabled={
              !dadosPesagem.valor ||
              parseFloat(dadosPesagem.valor) <= 0 ||
              loading
            }
            sx={{ mt: 1 }}
          >
            {loading ? "Finalizando..." : "Finalizar Atendimento"}
          </Button>
        </Box>
      </StyledPaper>
    </>
  );
};

export default PesagemComponent;
