import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, InputLabel, MenuItem, Select, SelectChangeEvent, TextField } from "@mui/material";
import { idTipoUsuario } from "../../../services/globals";
import { toast } from "react-toastify";
import { useCallback, useEffect, useState } from "react";
import { LocalDTO, Ordem } from "../../../interfaces/agendamento";
import { ITransportadora } from "../../../interfaces/veiculo";
import { IRota } from "../../../interfaces/rota";

interface IFluxoOperacao {
  idcFluxoOperacao: number;
  nomeFluxoOperacao: string;
}

export const OrdemModal: React.FC<{
  open: boolean;
  onClose: () => void;
  ordem: Ordem;
  isEditing: boolean;
  onSave: (ordem: Ordem) => Promise<boolean>;
  transportadoras: ITransportadora[];
  locais: LocalDTO[];
  fluxosOperacao: IFluxoOperacao[];
  rotas: IRota[];
  loadingRotas: boolean;
  carregarRotas: (idcTransportadora: number) => void;
}> = ({ open, onClose, ordem, isEditing, onSave, transportadoras, locais, fluxosOperacao, rotas, loadingRotas, carregarRotas }) => {
  const [currentOrdem, setCurrentOrdem] = useState<Ordem>(ordem);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setCurrentOrdem(ordem);
  }, [ordem]);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target;

      setCurrentOrdem((prev) => ({
        ...prev,
        [name]:
          name === "peso" || name === "valor"
            ? parseFloat(value) || 0
            : name === "numeroVolume" ||
              name === "tipoOperacao" ||
              name === "quantidadeSKU"
            ? parseInt(value) || 0
            : value,
      }));
    },
    [],
  );

  const handleSelectChange = useCallback(
    (e: SelectChangeEvent<unknown>) => {
      const { name, value } = e.target;

      const newValue = value === "" ? null : value;

      setCurrentOrdem((prev) => ({
        ...prev,
        [name as string]: newValue,
      }));

      if (name === "idcTransportadora") {
        carregarRotas(newValue as number);
        setCurrentOrdem((prev) => ({
          ...prev,
          idcRota: undefined,
        }));
      }
    },
    [carregarRotas],
  );

  const handleSubmit = async () => {
    if (saving) return;

    if (!currentOrdem.numero.trim()) {
      toast.error("Número da ordem é obrigatório");
      return;
    }
    if (!currentOrdem.idcTransportadora) {
      toast.error("Transportadora é obrigatória");
      return;
    }

    setSaving(true);
    try {
      const operationSuccessful = await onSave(currentOrdem);
      if (operationSuccessful) {
        onClose();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    if (!saving) {
      onClose();
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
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
      <DialogTitle>
        {isEditing ? "Editar Ordem" : "Adicionar Nova Ordem"}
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
              name="numero"
              label="Número da Ordem *"
              value={currentOrdem.numero}
              onChange={handleInputChange}
              sx={{ flex: { xs: "1 1 100%", sm: "1 1 250px" } }}
              required
              disabled={saving}
            />
            <TextField
              name="data"
              label="Data *"
              type="date"
              value={currentOrdem.data}
              onChange={handleInputChange}
              InputLabelProps={{ shrink: true }}
              sx={{ flex: { xs: "1 1 100%", sm: "1 1 200px" } }}
              required
              disabled={saving || !!currentOrdem.idcAgendamento}
            />
          </Box>

          <Box display="flex" flexWrap="wrap" gap={2}>
            <FormControl sx={{ flex: { xs: "1 1 100%", sm: "1 1 250px" } }}>
              <InputLabel>Transportadora *</InputLabel>
              <Select
                name="idcTransportadora"
                value={currentOrdem.idcTransportadora || ""}
                label="Transportadora *"
                onChange={handleSelectChange}
                disabled={idTipoUsuario === 2 || saving}
                required
              >
                {transportadoras.map((transportadora) => (
                  <MenuItem
                    key={transportadora.idcTransportadora}
                    value={transportadora.idcTransportadora}
                  >
                    {transportadora.nomeTransportadora}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl sx={{ flex: { xs: "1 1 100%", sm: "1 1 200px" } }}>
              <InputLabel>Tipo de Operação *</InputLabel>
              <Select
                name="tipoOperacao"
                value={currentOrdem.tipoOperacao}
                label="Tipo de Operação *"
                onChange={handleSelectChange}
                required
                disabled={saving}
              >
                <MenuItem value={1}>Carga</MenuItem>
                <MenuItem value={2}>Descarga</MenuItem>
              </Select>
            </FormControl>
          </Box>

          <Box display="flex" flexWrap="wrap" gap={2}>
            <TextField
              name="peso"
              label="Peso (kg)"
              type="text"
              value={currentOrdem.peso}
              onChange={handleInputChange}
              sx={{ flex: { xs: "1 1 100%", sm: "1 1 150px" } }}
              inputProps={{ min: 0, step: 0.01 }}
              disabled={saving}
            />
            <TextField
              name="numeroVolume"
              label="Qtde. Volumes"
              type="text"
              value={currentOrdem.numeroVolume}
              onChange={handleInputChange}
              sx={{ flex: { xs: "1 1 100%", sm: "1 1 120px" } }}
              inputProps={{ min: 0 }}
              disabled={saving}
            />
            <TextField
              name="quantidadeSKU"
              label="Qtde. SKU"
              type="text"
              value={currentOrdem.quantidadeSKU}
              onChange={handleInputChange}
              sx={{ flex: { xs: "1 1 100%", sm: "1 1 120px" } }}
              inputProps={{ min: 0 }}
              disabled={saving}
            />
            <TextField
              name="valor"
              label="Valor (R$)"
              type="text"
              value={currentOrdem.valor}
              onChange={handleInputChange}
              sx={{ flex: { xs: "1 1 100%", sm: "1 1 150px" } }}
              inputProps={{ min: 0, step: 0.01 }}
              disabled={saving}
            />
          </Box>

          <Box display="flex" flexWrap="wrap" gap={2}>
            <FormControl sx={{ flex: { xs: "1 1 100%", sm: "1 1 250px" } }}>
              <InputLabel>Local Previsto</InputLabel>
              <Select
                name="idcLocalPrevisto"
                value={currentOrdem.idcLocalPrevisto || ""}
                label="Local Previsto"
                onChange={handleSelectChange}
                disabled={saving}
              >
                <MenuItem value="">Nenhum</MenuItem>
                {locais.map((local) => (
                  <MenuItem key={local.idcLocal} value={local.idcLocal}>
                    {local.codigoLocal} - {local.nomeLocal}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl sx={{ flex: { xs: "1 1 100%", sm: "1 1 200px" } }}>
              <InputLabel>Rota</InputLabel>
              <Select
                name="idcRota"
                value={currentOrdem.idcRota || ""}
                label="Rota"
                onChange={handleSelectChange}
                disabled={
                  !currentOrdem.idcTransportadora || loadingRotas || saving
                }
              >
                <MenuItem value="">
                  {loadingRotas ? "Carregando..." : "Nenhuma"}
                </MenuItem>
                {rotas.map((rota) => (
                  <MenuItem key={rota.idcRota} value={rota.idcRota}>
                    {rota.nomeRota}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          <Box display="flex" flexWrap="wrap" gap={2}>
            <FormControl fullWidth>
              <InputLabel>Fluxo de Operação</InputLabel>
              <Select
                name="idcFluxoOperacao"
                value={currentOrdem.idcFluxoOperacao || ""}
                label="Fluxo de Operação"
                onChange={handleSelectChange}
                disabled={saving}
              >
                <MenuItem value="">Nenhum</MenuItem>
                {fluxosOperacao.map((fluxo) => (
                  <MenuItem
                    key={fluxo.idcFluxoOperacao}
                    value={fluxo.idcFluxoOperacao}
                  >
                    {fluxo.nomeFluxoOperacao}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          <TextField
            name="numeroAgrupamento"
            label="Número de Agrupamento"
            value={currentOrdem.numeroAgrupamento || ""}
            onChange={handleInputChange}
            fullWidth
            disabled={saving}
          />

          <TextField
            name="observacao"
            label="Observações"
            value={currentOrdem.observacao || ""}
            onChange={handleInputChange}
            multiline
            rows={3}
            fullWidth
            disabled={saving}
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ p: { xs: 2, sm: 3 }, gap: 1 }}>
        <Button
          onClick={handleClose}
          color="secondary"
          sx={{ flex: { xs: "1 1 120px", sm: "0 0 auto" } }}
          disabled={saving}
        >
          Cancelar
        </Button>
        <Button
          onClick={handleSubmit}
          color="primary"
          variant="contained"
          sx={{ flex: { xs: "1 1 120px", sm: "0 0 auto" } }}
          disabled={saving}
        >
          {saving ? "Salvando..." : isEditing ? "Atualizar" : "Salvar"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

