import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
} from "@mui/material";
import { IModelo, ISituacao, ITipo, ITransportadora, IVeiculo } from "../../../interfaces/veiculo";
import { VeiculoForm } from "../../../components/VeiculoForm/VeiculoForm";
import { t } from "i18next";

interface VeiculoModalProps {
  open: boolean;
  onClose: () => void;
  veiculo: IVeiculo | null;
  onSubmit: (veiculoData: Omit<IVeiculo, "idcVeiculo">) => Promise<void>;
  tipos: ITipo[];
  modelos: IModelo[];
  situacoes: ISituacao[];
  transportadoras: ITransportadora[];
  setIdTipoVeiculoSelecionado: (id: number) => void;
}

const VeiculoModal: React.FC<VeiculoModalProps> = ({
  open,
  onClose,
  veiculo,
  onSubmit,
  tipos,
  modelos,
  situacoes,
  transportadoras,
  setIdTipoVeiculoSelecionado,
}) => {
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
        {veiculo ? t("tela_veiculos.editar_veiculo") : t("tela_veiculos.cadastrar_veiculo")}
      </DialogTitle>
      <DialogContent>
        <VeiculoForm
          veiculo={veiculo}
          onSubmit={onSubmit}
          onCancel={onClose}
          tipos={tipos}
          modelos={modelos}
          situacoes={situacoes}
          transportadoras={transportadoras}
          setIdTipoVeiculoSelecionado={setIdTipoVeiculoSelecionado}
        />
      </DialogContent>
    </Dialog>
  );
};

export default VeiculoModal;