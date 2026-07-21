import {
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import { useEffect, useState } from "react";
import {
  IModelo,
  ISituacao,
  ITipo,
  ITransportadora,
  IVeiculo,
} from "../../interfaces/veiculo";
import { formatarIdentificacao } from "../../pages/totem/Globals";
import api from "../../services/api";
import { t } from "i18next";
import { toast } from "react-toastify";
import { idEmpresa, idTransportadora } from "../../services/globals";
import { ModeloVeiculo } from "../../pages/cadastros/modeloVeiculos/ModeloVeiculoPage";

interface VeiculoFormProps {
  veiculo: IVeiculo | null;
  onSubmit: (data: Omit<IVeiculo, "idcVeiculo">) => void;
  onCancel: () => void;
  tipos: ITipo[];
  modelos: IModelo[];
  situacoes: ISituacao[];
  transportadoras: ITransportadora[];
  setIdTipoVeiculoSelecionado: (id: number) => void;
}

export const VeiculoForm: React.FC<VeiculoFormProps> = ({
  veiculo,
  onSubmit,
  onCancel,
  tipos,
  modelos,
  situacoes,
  transportadoras,
  setIdTipoVeiculoSelecionado,
}) => {
  const [formData, setFormData] = useState<Omit<IVeiculo, "idcVeiculo">>({
    idcTipoVeiculo: veiculo?.idcTipoVeiculo || 0,
    idcModeloVeiculo: veiculo?.idcModeloVeiculo || 0,
    //idcProprietario: veiculo?.idcProprietario || 0,
    idcTransportadora: veiculo?.idcTransportadora || idTransportadora as unknown as number,
    idcSituacaoVeiculo: veiculo?.idcSituacaoVeiculo || 1,
    placaVeiculo: veiculo?.placaVeiculo || "",
    codigoBrr: veiculo?.codigoBrr || "",
    idcEmpresa: idEmpresa,
    anoFabricacao: veiculo?.anoFabricacao || "",
    anoModelo: veiculo?.anoModelo || "",
    pesoTara: veiculo?.pesoTara || 0,
    siglaUF: veiculo?.siglaUF || "",
    cor: veiculo?.cor || "",
    nomeTipoVeiculo: veiculo?.nomeTipoVeiculo || "",
    nomeModeloVeiculo: veiculo?.nomeModeloVeiculo || "",
    nomeTransportadora: veiculo?.nomeTransportadora || "",
    nomeSituacaoVeiculo: veiculo?.nomeSituacaoVeiculo || "",
  });
  const [listaTipos, setListaTipos] = useState<ITipo[]>(tipos);
  const [listaModelos, setListaModelos] = useState<IModelo[]>(modelos);
  const [openTipoDialog, setOpenTipoDialog] = useState(false);
  const [openModeloDialog, setOpenModeloDialog] = useState(false);
  const [currentTipo, setCurrentTipo] = useState<Partial<ITipo>>({});
  const [currentModelo, setCurrentModelo] = useState<Partial<ModeloVeiculo>>(
    {}
  );

  const resetSelects = () => {
    setFormData((prev) => ({
      ...prev,
      idcTipoVeiculo: veiculo?.idcTipoVeiculo || 0,
      idcModeloVeiculo: veiculo?.idcModeloVeiculo || 0,
      nomeModeloVeiculo: veiculo?.nomeModeloVeiculo || '',
      nomeTipoVeiculo: veiculo?.nomeTipoVeiculo || ''
    }));
    console.log(formData);
    listarTipoVeiculo();
    listarModeloVeiculo(Number(veiculo?.idcTipoVeiculo));
    // Se quiser também limpar a lista de modelos quando resetar tipo:
    setListaModelos([]);
  };

  const listarTipoVeiculo = async () => {
    try {
      const response = await api.get<ITipo[]>("/Veiculo/listar-tipos");
      setListaTipos(response.data);
    } catch (error) {
      console.error("Erro ao listar tipos de veículo:", error);
    }
  };

  const listarTipoUnicoVeiculo = async () => {
    if (!veiculo?.idcVeiculo) return;
  
    try {
      const response = await api.get<ITipo[]>("/Veiculo/listar-tipo-por-id", {
        params: { idcTipoVeiculo: veiculo.idcTipoVeiculo }
      });
      listarModeloVeiculo(response.data[0].idcTipoVeiculo);
    } catch (error) {
      console.error("Erro ao listar tipos de veículo:", error);
    }
  };

  const listarModeloVeiculo = async (id: number) => {
    try {
      const response = await api.get("/Veiculo/listar-modelos", {
        params: { idcTipoVeiculo: id },
      });
      setListaModelos(response.data);
      console.log(response.data[0])
      return response.data[0].idcModeloVeiculo;
    } catch (error) {
      console.error(error);
    }
  };

  const saveTipoVeiculo = async () => {
    try {
      const dados = {
        nomeTipoVeiculo: currentTipo.nomeTipoVeiculo,
        idcEmpresa: idEmpresa,
      };
      await api.post("/Veiculo/cadastrarTipoVeiculo", dados);
      await listarTipoVeiculo();
      toast.success("Tipo adicionado com sucesso!");
      setOpenTipoDialog(false);
      resetSelects();
    } catch (error) {
      toast.error("Erro ao salvar tipo de veículo");
      console.error(error);
    }
  };

  const saveModeloVeiculo = async () => {
    try {
      const dados = {
        nomeModeloVeiculo: currentModelo.nomeModeloVeiculo,
        pesoMax: currentModelo.pesoMax,
        idcTipoVeiculo: currentModelo.idcTipoVeiculo,
        idcEmpresa: idEmpresa,
        volumeMax: currentModelo.volumeMax,
        ordemMax: currentModelo.ordemMax,
        valorMax: currentModelo.valorMax,
      };

        await api.post("/Veiculo/cadastrarModeloVeiculo", dados);
        toast.success("Modelo adicionado com sucesso!");

      setOpenModeloDialog(false);
      if (currentModelo.idcTipoVeiculo) {
        listarModeloVeiculo(currentModelo.idcTipoVeiculo);
      }
    } catch (error) {
      toast.error("Erro ao salvar modelo de veículo");
      console.error(error);
    }
  };

  
  const openNewModeloDialog = () => {
    setOpenModeloDialog(true);
  };


  const openNewTipoDialog = () => {
    setCurrentTipo({});
    setOpenTipoDialog(true);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    console.log(value);
    let novoValor = value;
    if (name === "placaVeiculo") {
      novoValor = formatarIdentificacao(value);
    }
    setFormData((prev) => ({ ...prev, [name]: novoValor }));
  };

  const handleSelectChange = (
    e: SelectChangeEvent<number | string | string[]>
  ) => {
    const { name, value } = e.target;
    if (name === "idcTipoVeiculo") {
      if (Array.isArray(value)) {
        console.error("Valor inválido para idcTipoVeiculo, esperado number, recebeu array");
        return;
      }
    
      const idTipo = typeof value === "string" ? parseInt(value, 10) : value;
      setIdTipoVeiculoSelecionado(idTipo);
    
      // Limpa a lista de modelos imediatamente
      setListaModelos([]);
    
      // Agora busca os modelos do tipo selecionado
      listarModeloVeiculo(idTipo);
     
      if(idTipo){
        setFormData((prev) => ({
          ...prev,
          [name]: idTipo,
          idcModeloVeiculo: 0, // limpa o modelo selecionado
        }));
      }
     listarTipoUnicoVeiculo()
      return;
    }
    
  
    // Para os outros campos, apenas atualiza normalmente
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  
  

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit(formData);
  };

  useEffect(() => {
    listarTipoUnicoVeiculo()

  }, [veiculo?.idcTipoVeiculo])

  return (
    <form onSubmit={handleSubmit}>
      <Box display="flex" gap={2} mt={1}>
        <TextField
          label={t("tela_veiculos.form.placa")}
          name="placaVeiculo"
          value={formData.placaVeiculo}
          onChange={handleChange}
          required
          fullWidth
          margin="normal"
        />
       <TextField
         label={t("tela_veiculos.form.estado")}
          name="siglaUF"
          value={formData.siglaUF}
          onChange={handleChange}
          required
          fullWidth
          margin="normal"
        />
        {/* MultiSelect de UF */}
        {/* <FormControl fullWidth required margin="normal">
          <InputLabel id="uf-label">{t("tela_veiculos.form.estado")}</InputLabel>
          <Select
            labelId="uf-label"
            name="idcUf"
            value={ufsSelecionadas}
            onChange={handleSelectChange}
            input={<OutlinedInput label={t("tela_veiculo.form.estado")} />}
            renderValue={(selected) => (selected as string[]).join(", ")}
          >
            {estados.map((estado) => (
              <MenuItem key={estado.sigla} value={estado.sigla}>
                <Checkbox
                  checked={ufsSelecionadas.indexOf(estado.sigla) > -1}
                />
                <ListItemText primary={`${estado.sigla} - ${estado.nome}`} />
              </MenuItem>
            ))}
          </Select>
        </FormControl> */}
      </Box>

      <Box display="flex" gap={2} mt={1}>
        <FormControl fullWidth required margin="normal">
          <InputLabel id="transportadora-label">{t("tela_veiculos.form.transportadora")}</InputLabel>
          <Select
            labelId="transportadora-label"
            name="idcTransportadora"
            value={formData.idcTransportadora}
            onChange={handleSelectChange}
            label={t("tela_veiculos.form.transportadora")}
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
        <FormControl fullWidth required margin="normal">
          <InputLabel>Status</InputLabel>
          <Select
            name="idcSituacaoVeiculo"
            value={formData.idcSituacaoVeiculo}
            onChange={handleSelectChange}
            label="Status"
          >
            {situacoes.map((item) => (
              <MenuItem
                key={item.idcSituacaoVeiculo}
                value={item.idcSituacaoVeiculo}
              >
                {item.nomeSituacaoVeiculo}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      <Box display="flex" gap={2} mt={1}>
        <FormControl fullWidth required margin="normal">
          <InputLabel id="tipoVeiculo-label">{t("tela_veiculos.form.tipo_veiculo")}</InputLabel>
          <Select
            labelId="tipoVeiculo-label"
            name="idcTipoVeiculo"
            value={formData.idcTipoVeiculo}
            onChange={handleSelectChange}
            label={t("tela_veiculos.form.tipo_veiculo")}
          >
            {listaTipos.map((item) => (
              <MenuItem key={item.idcTipoVeiculo} value={item.idcTipoVeiculo}>
                {item.nomeTipoVeiculo}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl fullWidth required margin="normal">
          <InputLabel id="modeloVeiculo-label">{t("tela_veiculos.form.modelo_veiculo")}</InputLabel>
          <Select
            labelId="modeloVeiculo-label"
            name="idcModeloVeiculo"
            value={formData.idcModeloVeiculo}
            onChange={handleSelectChange}
            label={t("tela_veiculos.form.modelo_veiculo")}
          >
            {listaModelos.map((item) => (
              <MenuItem
                key={item.idcModeloVeiculo}
                value={item.idcModeloVeiculo}
              >
                {item.nomeModeloVeiculo}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      <Box display="flex" gap={2} mt={1}>
        <TextField
          label={t("tela_veiculos.form.ano_fabricacao")}
          name="anoFabricacao"
          value={formData.anoFabricacao}
          onChange={handleChange}
          required
          fullWidth
          margin="normal"
        />

        <TextField
         label={t("tela_veiculos.form.ano_modelo")}
          name="anoModelo"
          value={formData.anoModelo}
          onChange={handleChange}
          required
          fullWidth
          margin="normal"
        />
      </Box>

      <Box display="flex" gap={2} mt={1}>
        <TextField
           label={t("tela_veiculos.form.peso_tara")}
          name="pesoTara"
          type="number"
          value={formData.pesoTara}
          onChange={handleChange}
          required
          fullWidth
          margin="normal"
        />

        <TextField
           label={t("tela_veiculos.form.cor")}
          name="cor"
          value={formData.cor}
          onChange={handleChange}
          fullWidth
          margin="normal"
        />
      </Box>

      <Box display="flex" justifyContent="flex-end" gap={1} mt={2}>
      <Button variant="contained" color="primary" onClick={openNewTipoDialog}>
        {t("tela_veiculos.form.cadastrar_tipo")}
        </Button>
        <Button variant="contained" color="primary" onClick={openNewModeloDialog}>
        {t("tela_veiculos.form.cadastrar_modelo")}
        </Button>
        <Button variant="outlined" onClick={onCancel}>
       {t("tela_veiculos.form.cancelar")}
        </Button>
        <Button type="submit" variant="contained" color="primary">
        {t("tela_veiculos.form.salvar")}
        </Button>
      </Box>

      <Dialog open={openTipoDialog} onClose={() => setOpenTipoDialog(false)}>
          <DialogTitle>
            {currentTipo.idcTipoVeiculo ? "Editar Tipo" : "Novo Tipo"}
          </DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              label="Nome do Tipo"
              fullWidth
              variant="outlined"
              value={currentTipo.nomeTipoVeiculo || ""}
              onChange={(e) =>
                setCurrentTipo({
                  ...currentTipo,
                  nomeTipoVeiculo: e.target.value,
                })
              }
              sx={{ mt: 2 }}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenTipoDialog(false)}>Cancelar</Button>
            <Button
              onClick={saveTipoVeiculo}
              disabled={!currentTipo.nomeTipoVeiculo}
              variant="contained"
            >
              Salvar
            </Button>
          </DialogActions>
        </Dialog>
        <Dialog
          open={openModeloDialog}
          onClose={() => setOpenModeloDialog(false)}
        >
          <DialogTitle>
            {currentModelo.idcModeloVeiculo ? "Editar Modelo" : "Novo Modelo"}
          </DialogTitle>
          <DialogContent>
            <Box display="flex" gap={2} mt={1}>
              <FormControl fullWidth sx={{ mt: 2, mb: 2 }}>
                <InputLabel>Tipo de Veículo</InputLabel>
                <Select
                  value={currentModelo.idcTipoVeiculo || ""}
                  label="Tipo de Veículo"
                  onChange={(e) =>
                    setCurrentModelo({
                      ...currentModelo,
                      idcTipoVeiculo: e.target.value as number,
                    })
                  }
                  disabled={!!currentModelo.idcModeloVeiculo}
                >
                  {listaTipos.map((tipo) => (
                    <MenuItem
                      key={tipo.idcTipoVeiculo}
                      value={tipo.idcTipoVeiculo}
                    >
                      {tipo.nomeTipoVeiculo}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
            <Box display="flex" gap={2} mt={1}>
              <TextField
                margin="dense"
                label="Nome do Modelo"
                fullWidth
                variant="outlined"
                value={currentModelo.nomeModeloVeiculo || ""}
                onChange={(e) =>
                  setCurrentModelo({
                    ...currentModelo,
                    nomeModeloVeiculo: e.target.value,
                  })
                }
                sx={{ mb: 2 }}
              />
              <TextField
                margin="dense"
                label="Peso Máximo (kg)"
                fullWidth
                variant="outlined"
                type="number"
                value={currentModelo.pesoMax || ""}
                onChange={(e) =>
                  setCurrentModelo({
                    ...currentModelo,
                    pesoMax: Number(e.target.value),
                  })
                }
              />
            </Box>
            <Box display="flex" gap={2} mt={1}>
              <TextField
                margin="dense"
                label="Quantidade de Ordens (Max)"
                fullWidth
                variant="outlined"
                value={currentModelo.ordemMax || ""}
                onChange={(e) =>
                  setCurrentModelo({
                    ...currentModelo,
                    ordemMax: Number(e.target.value),
                  })
                }
                sx={{ mb: 2 }}
              />
              <TextField
                margin="dense"
                label="Volume Máximo"
                fullWidth
                variant="outlined"
                type="number"
                value={currentModelo.volumeMax || ""}
                onChange={(e) =>
                  setCurrentModelo({
                    ...currentModelo,
                    volumeMax: Number(e.target.value),
                  })
                }
              />
            </Box>
            <Box display="flex" gap={2} mt={1}>
              <TextField
                margin="dense"
                label="Valor Máximo R$"
                type="number"
                fullWidth
                variant="outlined"
                value={currentModelo.valorMax || ""}
                onChange={(e) =>
                  setCurrentModelo({
                    ...currentModelo,
                    valorMax: Number(e.target.value),
                  })
                }
                sx={{ mb: 2 }}
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenModeloDialog(false)}>Cancelar</Button>
            <Button
              onClick={saveModeloVeiculo}
              disabled={
                !currentModelo.nomeModeloVeiculo ||
                !currentModelo.idcTipoVeiculo
              }
              variant="contained"
            >
              Salvar
            </Button>
          </DialogActions>
        </Dialog>
    </form>
    
  );
};
