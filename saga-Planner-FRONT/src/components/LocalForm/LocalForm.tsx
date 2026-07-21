import { useState } from "react";
import { ILocal, ITipoLocal } from "../../interfaces/local";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import FormControl from "@mui/material/FormControl";
import { InputLabel, MenuItem, Select, SelectChangeEvent } from "@mui/material";
import { useTranslation } from "react-i18next";

interface LocalFormProps {
  local: ILocal | null;
  onSubmit: (data: Omit<ILocal, "id">) => void;
  onCancel: () => void;
  tipoLocal: ITipoLocal[];
}

export const LocalForm: React.FC<LocalFormProps> = ({
  local,
  onSubmit,
  onCancel,
  tipoLocal,
}) => {
  const { t } = useTranslation();

  const [formData, setFormData] = useState<ILocal>({
    idcLocal: local?.idcLocal || undefined,
    nomeLocal: local?.nomeLocal || "",
    idcTipoLocal: local?.idcTipoLocal || undefined,
    nomeSite: local?.nomeSite || "",
    codigoLocal: local?.codigoLocal || "",
    latitude: local?.latitude || "",
    longitude: local?.longitude || "",
    quantidadeMaxVeiculo: local?.quantidadeMaxVeiculo || undefined,
    nroSequenciaEntrada: local?.nroSequenciaEntrada || undefined,
    idcSite: local?.idcSite || undefined,
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (e: SelectChangeEvent) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: Number(value),
    }));
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value ? parseInt(value) : 0,
    }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      <Box
        display="flex"
        flexDirection="column"
        gap={2}
        mt={2}
      >
        {/* Código e Nome */}
        <Box display="flex" gap={2}>
          <TextField
            label={t("tela_locais.form.codigo_local")}
            name="codigoLocal"
            value={formData.codigoLocal}
            onChange={handleChange}
            required
            fullWidth
          />
          <TextField
            label={t("tela_locais.form.nome_local")}
            name="nomeLocal"
            value={formData.nomeLocal}
            onChange={handleChange}
            required
            fullWidth
          />
        </Box>

        {/* Tipo */}
        <Box display="flex" gap={2}>
          <FormControl style={{ width: 250 }} required margin="normal">
            <InputLabel id="tipo-label">
              {t("tela_locais.form.tipo")}
            </InputLabel>
            <Select
              labelId="tipo-label"
              name="idcTipoLocal"
              value={formData.idcTipoLocal?.toString() ?? ""}
              onChange={handleSelectChange}
              label={t("tela_locais.form.tipo")}
            >
              {tipoLocal.map((tipo) => (
                <MenuItem key={tipo.idcTipoLocal} value={tipo.idcTipoLocal}>
                  {tipo.nomeTipoLocal}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

       

        {/* Latitude e Longitude */}
        <Box display="flex" gap={2}>
          <TextField
            label={t("tela_locais.form.longitude")}
            name="longitude"
            value={formData.longitude}
            onChange={handleChange}
            fullWidth
          />
          <TextField
            label={t("tela_locais.form.latitude")}
            name="latitude"
            type="text"
            value={formData.latitude || ""}
            onChange={handleChange}
            fullWidth
          />
        </Box>

        {/* Quantidade Máx e Sequência */}
        <Box display="flex" gap={2}>
          <TextField
            label={t("tela_locais.form.qtd_max_veiculo")}
            name="quantidadeMaxVeiculo"
            type="number"
            value={formData.quantidadeMaxVeiculo || ""}
            onChange={handleNumberChange}
            fullWidth
          />
          <TextField
            label={t("tela_locais.form.sequencia_entrada")}
            name="nroSequenciaEntrada"
            type="number"
            value={formData.nroSequenciaEntrada || ""}
            onChange={handleNumberChange}
            fullWidth
          />
        </Box>

        {/* Botões */}
        <Box display="flex" justifyContent="flex-end" gap={1} mt={2}>
          <Button variant="outlined" onClick={onCancel}>
            {t("tela_locais.form.cancelar")}
          </Button>
          <Button type="submit" variant="contained" color="primary">
            {t("tela_locais.form.salvar")}
          </Button>
        </Box>
      </Box>
    </form>
  );
};
