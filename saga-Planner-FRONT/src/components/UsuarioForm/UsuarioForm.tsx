import {
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
  TextField,
} from "@mui/material";
import { useState } from "react";
import { ISituacao, ITipo } from "../../interfaces/usuario";
import { ITransportadora } from "../../interfaces/veiculo";
import { useTranslation } from "react-i18next";

interface UserFormProps {
  user: {
    codigoUsuario: string;
    nomeUsuario: string;
    idcTipoUsuario: number;
    idcSituacaoUsuario: number;
    idcTransportadora: number;
    senha: string;
    confirmacaoSenha?: string;
    emailNotificacao?: string;
  } | null;
  onSubmit: (data: {
    codigoUsuario: string;
    nomeUsuario: string;
    idcTipoUsuario: number;
    idcSituacaoUsuario: number;
    idcTransportadora: number;
    senha: string;
    confirmacaoSenha?: string;
    emailNotificacao?: string;
  }) => void;
  onCancel: () => void;
  tipos: ITipo[];
  situacoes: ISituacao[];
  tipoTransportadora: ITransportadora[];
}

export const UserForm: React.FC<UserFormProps> = ({
  user,
  onSubmit,
  onCancel,
  tipos,
  situacoes,
  tipoTransportadora,
}) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    nomeUsuario: user?.nomeUsuario || "",
    codigoUsuario: user?.codigoUsuario || "",
    idcTipoUsuario: user?.idcTipoUsuario || 0,
    idcSituacaoUsuario: user?.idcSituacaoUsuario || 0,
    idcTransportadora: user?.idcTransportadora || 0,
    senha: user?.senha || "",
    confirmacaoSenha: user?.confirmacaoSenha || "",
    emailNotificacao: user?.emailNotificacao || "",
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSelectChange = (e: SelectChangeEvent) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: Number(value),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      <Box display="flex" flexDirection="row" gap={2}>
        <TextField
          label={t("usuario_form.nome")}
          name="nomeUsuario"
          value={formData.nomeUsuario}
          onChange={handleInputChange}
          required
          fullWidth
          variant="outlined"
          margin="normal"
        />
        <TextField
          label={t("usuario_form.codigo")}
          name="codigoUsuario"
          value={formData.codigoUsuario}
          onChange={handleInputChange}
          required
          fullWidth
          variant="outlined"
          margin="normal"
        />
      </Box>
      <Box display="flex" flexDirection="row" gap={2}>
        <TextField
          label={t("usuario_form.senha")}
          name="senha"
          type="password"
          value={formData.senha}
          onChange={handleInputChange}
          required
          fullWidth
          variant="outlined"
          margin="normal"
        />
        <TextField
          label={t("usuario_form.confirmacao_senha")}
          name="confirmacaoSenha"
          type="password"
          value={formData.confirmacaoSenha}
          onChange={handleInputChange}
          required
          fullWidth
          variant="outlined"
          margin="normal"
        />
      </Box>
      <Box display="flex" flexDirection="row" gap={2}>
        <FormControl fullWidth required margin="normal">
          <InputLabel id="tipo-label">{t("usuario_form.tipo")}</InputLabel>
          <Select
            labelId="tipo-label"
            name="idcTipoUsuario"
            value={formData.idcTipoUsuario.toString()}
            onChange={handleSelectChange}
          >
            {tipos.map((tipo) => (
              <MenuItem key={tipo.idcTipoUsuario} value={tipo.idcTipoUsuario}>
                {tipo.nomeTipoUsuario}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl fullWidth margin="normal">
          <InputLabel id="transportadora-label">{t("usuario_form.transportadora")}</InputLabel>
          <Select
            labelId="transportadora-label"
            name="idcTransportadora"
            value={formData.idcTransportadora.toString()}
            onChange={handleSelectChange}
          >
            {tipoTransportadora.map((tipo) => (
              <MenuItem key={tipo.idcTransportadora} value={tipo.idcTransportadora}>
                {tipo.nomeTransportadora}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>
      <Box display="flex" flexDirection="row" gap={2}>
        <FormControl fullWidth required margin="normal">
          <InputLabel id="situacao-label">{t("usuario_form.situacao")}</InputLabel>
          <Select
            labelId="situacao-label"
            name="idcSituacaoUsuario"
            value={formData.idcSituacaoUsuario.toString()}
            onChange={handleSelectChange}
          >
            {situacoes.map((sit) => (
              <MenuItem key={sit.idcSituacaoUsuario} value={sit.idcSituacaoUsuario}>
                {sit.nomeSituacaoUsuario}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <TextField
          label={"Email de Notificação"}
          name="emailNotificacao"
          type="text"
          value={formData.emailNotificacao}
          onChange={handleInputChange}
          fullWidth
          variant="outlined"
          margin="normal"
        />

      </Box>
      <Box display="flex" justifyContent="flex-end" gap={1} mt={2}>
        <Button variant="outlined" onClick={onCancel}>
          {t("usuario_form.cancelar")}
        </Button>
        <Button type="submit" variant="contained" color="primary">
          {t("usuario_form.salvar")}
        </Button>
      </Box>
    </form>
  );
};
