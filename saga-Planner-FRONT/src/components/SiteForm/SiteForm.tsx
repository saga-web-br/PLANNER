import { useState } from "react";
import { ISite } from "../../interfaces/site";
import { SelectChangeEvent } from "@mui/material/Select";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";

interface SiteFormProps {
  site: ISite | null;
  onSubmit: (data: Omit<ISite, "id" | "createdAt">, file: File | null, fileTotem2: File | null) => void;
  onCancel: () => void;
}
  
export const SiteForm: React.FC<SiteFormProps> = ({ site, onSubmit, onCancel }) => {
  const { t } = useTranslation();
  
  const [formData, setFormData] = useState<ISite>({
    idcSite: site?.idcSite || undefined,
    idcEmpresa: site?.idcEmpresa || undefined,
    codigoSite: site?.codigoSite || "",
    nomeSite: site?.nomeSite || "",
    latitude: site?.latitude || "",
    longitude: site?.longitude || "",
    endereco: site?.endereco || "",
    descricaoSite: site?.descricaoSite || "",
    numero: site?.numero || "",
    bairro: site?.bairro || "",
    complemento: site?.complemento || "",
    horaInicioOperacao: site?.horaInicioOperacao || "",
    horaFimOperacao: site?.horaFimOperacao || "",
    horaInicioAlmoco: site?.horaInicioAlmoco || "",
    horaFimAlmoco: site?.horaFimAlmoco || "",
    tempoMaxEspera: site?.tempoMaxEspera || undefined,
    tempoToleranciaAgendamento_Antes: site?.tempoToleranciaAgendamento_Antes || undefined,
    tempoToleranciaAgendamento_Depois: site?.tempoToleranciaAgendamento_Depois || undefined,
    capacidadeCarga: site?.capacidadeCarga,
    capacidadeDescarga: site?.capacidadeDescarga,
    capacidadeAgendamento: site?.capacidadeAgendamento
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedFileTotem2, setSelectedFileTotem2] = useState<File | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleFileChangeTotem2 = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFileTotem2(e.target.files[0]);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | SelectChangeEvent
  ) => {
    const { name, value } = e.target;
  
    setFormData((prev) => {
      const novoFormData = { ...prev, [name]: value };
      return novoFormData;
    });
  };
  
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit(formData, selectedFile, selectedFileTotem2);
  };

  const buscarCoordenadas = async (enderecoCompleto: string) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
          enderecoCompleto
        )}&format=json`
      );
      const data = await response.json();
      if (data.length > 0) {
        const { lat, lon } = data[0];
        setFormData((prev) => ({
          ...prev,
          latitude: lat,
          longitude: lon,
        }));
      }
    } catch (error) {
      console.error("Erro ao buscar coordenadas:", error);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <Box display="flex" flexDirection="column" gap={2} mt={1}>
        <Box display="flex" gap={2}>
          <TextField
            label={t("tela_sites.form.codigo_site")}
            name="codigoSite"
            value={formData.codigoSite}
            onChange={handleChange}
            required
            fullWidth
          />
          <TextField
            label={t("tela_sites.form.nome_site")}
            name="nomeSite"
            value={formData.nomeSite}
            onChange={handleChange}
            required
            fullWidth
          />
          <TextField
            label={t("tela_sites.form.descricao_site")}
            name="descricaoSite"
            value={formData.descricaoSite}
            onChange={handleChange}
            fullWidth
          />
        </Box>
        <Box display="flex" gap={2}>
          <TextField
            label={t("tela_sites.form.endereco")}
            name="endereco"
            value={formData.endereco}
            onChange={handleChange}
            fullWidth
          />
          <TextField
            label={t("tela_sites.form.numero")}
            name="numero"
            value={formData.numero}
            onChange={handleChange}
            fullWidth
          />
          <TextField
            label={t("tela_sites.form.bairro")}
            name="bairro"
            value={formData.bairro}
            onChange={handleChange}
            onBlur={async () => {
              const enderecoCompleto = `${formData.endereco}, ${formData.numero}, ${formData.bairro}, Brasil`;
              if (enderecoCompleto.trim()) {
                buscarCoordenadas(enderecoCompleto);
              }
            }}
            fullWidth
          />
        </Box>
        <Box display="flex" gap={2}>
          <TextField
            label={t("tela_sites.form.complemento")}
            name="complemento"
            value={formData.complemento}
            onChange={handleChange}
            onBlur={async () => {
              const enderecoCompleto = `${formData.endereco}, ${formData.numero}, ${formData.bairro}, Brasil`;
              if (enderecoCompleto.trim()) {
                buscarCoordenadas(enderecoCompleto);
              }
            }}
            fullWidth
          />
          <TextField
            label={t("tela_sites.form.longitude")}
            name="longitude"
            type="number"
            value={formData.longitude}
            onChange={handleChange}
            fullWidth
          />
          <TextField
            label={t("tela_sites.form.latitude")}
            name="latitude"
            type="number"
            value={formData.latitude}
            onChange={handleChange}
            fullWidth
          />
        </Box>
        <Box display="flex" gap={2}>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            style={{ display: "none" }}
            id="site-image-upload"
          />
          <label htmlFor="site-image-upload">
            <Button variant="contained" component="span">
              {t("tela_sites.form.upload_totem1")}
            </Button>
          </label>
          {selectedFile && (
            <Typography variant="body2" sx={{ mt: 1 }}>
              {t("tela_sites.form.arquivo_selecionado")}: {selectedFile.name}
            </Typography>
          )}
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChangeTotem2}
            style={{ display: "none" }}
            id="site-image-upload2"
          />
          <label htmlFor="site-image-upload2">
            <Button variant="contained" component="span">
              {t("tela_sites.form.upload_totem2")}
            </Button>
          </label>
          {selectedFileTotem2 && (
            <Typography variant="body2" sx={{ mt: 1 }}>
              {t("tela_sites.form.arquivo_selecionado")}: {selectedFileTotem2.name}
            </Typography>
          )}
        </Box>
        <Box display="flex" gap={2}>
          <TextField
            label={t("tela_sites.form.hora_inicio_operacao")}
            name="horaInicioOperacao"
            type="time"
            value={formData.horaInicioOperacao}
            onChange={handleChange}
            fullWidth
          />
          <TextField
            label={t("tela_sites.form.hora_fim_operacao")}
            name="horaFimOperacao"
            type="time"
            value={formData.horaFimOperacao}
            onChange={handleChange}
            fullWidth
          />
          <TextField
            label={t("tela_sites.form.hora_inicio_almoco")}
            name="horaInicioAlmoco"
            type="time"
            value={formData.horaInicioAlmoco}
            onChange={handleChange}
            fullWidth
          />
          <TextField
            label={t("tela_sites.form.hora_fim_almoco")}
            name="horaFimAlmoco"
            type="time"
            value={formData.horaFimAlmoco}
            onChange={handleChange}
            fullWidth
          />
        </Box>
        <Box display="flex" gap={2}>
          <TextField
            name="tempoMaxEspera"
            label={t("tela_sites.form.tempo_max_espera")}
            type="number"
            value={formData.tempoMaxEspera}
            onChange={handleChange}
            fullWidth
          />
          <TextField
            name="tempoToleranciaAgendamento_Antes"
            label={t("tela_sites.form.tempo_tolerancia_antes")}
            type="number"
            value={formData.tempoToleranciaAgendamento_Antes}
            onChange={handleChange}
            fullWidth
          />
          <TextField
            name="tempoToleranciaAgendamento_Depois"
            label={t("tela_sites.form.tempo_tolerancia_depois")}
            type="number"
            value={formData.tempoToleranciaAgendamento_Depois}
            onChange={handleChange}
            fullWidth
          />
          </Box>
          <Box display="flex" gap={2}>
          <TextField
            name="capacidadeAgendamento"
            label={t("tela_sites.form.capacidade_agendamento")}
            type="number"
            value={formData.capacidadeAgendamento ?? ""}
            onChange={handleChange}
            fullWidth
          />
           <TextField
            name="capacidadeCarga"
            label={t("tela_sites.form.capacidade_carga")}
            type="number"
            value={formData.capacidadeCarga ?? ""}
            onChange={handleChange}
            fullWidth
          />
           <TextField
            name="capacidadeDescarga"
            label={t("tela_sites.form.capacidade_descarga")}
            type="number"
            value={formData.capacidadeDescarga ?? ""}
            onChange={handleChange}
            fullWidth
          />
        </Box>
        <Box display="flex" justifyContent="flex-end" gap={1} mt={2}>
          <Button variant="outlined" onClick={onCancel}>
            {t("tela_sites.form.cancelar")}
          </Button>
          <Button type="submit" variant="contained" color="primary">
            {t("tela_sites.form.salvar")}
          </Button>
        </Box>
      </Box>
    </form>
  );
};
