/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import {
  Button,
  TextField,
  Typography,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Paper,
  useTheme,
} from "@mui/material";
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
} from "@mui/icons-material";
import api from "../../../services/api";
import { idEmpresa, MySwal } from "../../../services/globals";
import { toast } from "react-toastify";
import { ITipo } from "../../../interfaces/veiculo";
import { t } from "i18next";
import Navbar from "../../../components/Navbar/Navbar";
import { PageHeader } from "../../../components/PageHeader";

export type ModeloVeiculo = {
  idcModeloVeiculo: number;
  nomeModeloVeiculo: string;
  pesoMax: number;
  idcTipoVeiculo: number;
  volumeMax: number;
  ordemMax: number;
  valorMax: number;
};

const ModeloVeiculoPage: React.FC = () => {
  const theme = useTheme();

  // ---------- ESTADOS ----------
  const [tiposVeiculo, setTiposVeiculo] = useState<ITipo[]>([]);
  const [modelosVeiculo, setModelosVeiculo] = useState<ModeloVeiculo[]>([]);
  const [idcTipoVeiculoSelecionado, setIdcTipoVeiculoSelecionado] = useState<number | "">("");
  
  // Tipo de Veículo
  const [openTipoDialog, setOpenTipoDialog] = useState(false);
  const [currentTipo, setCurrentTipo] = useState<Partial<ITipo>>({});
  
  // Modelo de Veículo
  const [openModeloDialog, setOpenModeloDialog] = useState(false);
  const [currentModelo, setCurrentModelo] = useState<Partial<ModeloVeiculo>>({});

  // ---------- TIPOS ----------
  const listarTipoVeiculo = async () => {
    try {
      const response = await api.get("/Veiculo/listar-tipos");
      setTiposVeiculo(response.data);
    } catch (error) {
      toast.error(t("tela_modelo_veiculo.erro_carregar_tipos"));
      console.error(error);
    }
  };

  const saveTipoVeiculo = async () => {
    try {
      const dados = {
        nomeTipoVeiculo: currentTipo.nomeTipoVeiculo,
        idcEmpresa: idEmpresa,
      };

      if (currentTipo.idcTipoVeiculo) {
        await api.put(`/Veiculo/atualizarTipoVeiculo/${currentTipo.idcTipoVeiculo}`, dados);
        toast.success("Tipo atualizado com sucesso!");
      } else {
        await api.post("/Veiculo/cadastrarTipoVeiculo", dados);
        toast.success("Tipo adicionado com sucesso!");
      }

      setOpenTipoDialog(false);
      listarTipoVeiculo();
    } catch (error) {
      toast.error("Erro ao salvar tipo de veículo");
      console.error(error);
    }
  };

  const deleteTipoVeiculo = async (id: number) => {
    const result = await MySwal.fire({
      title: t("tela_config.tipo_veiculo.confirmar_exclusao_titulo"),
      text: t("tela_config.tipo_veiculo.confirmar_exclusao_texto"),
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: t("tela_config.tipo_veiculo.confirmar_exclusao_confirmar"),
      cancelButtonText: t("tela_config.tipo_veiculo.confirmar_exclusao_cancelar"),
    });

    if (!result.isConfirmed) return;

    try {
      await api.delete(`/Veiculo/excluirTipoVeiculo/${id}`);
      setTiposVeiculo((prev) => prev.filter((tipo) => tipo.idcTipoVeiculo !== id));
      toast.success("Tipo excluído com sucesso!");
    } catch (error: any) {
      console.log(error);
      if (error.response && error.response.data) {
        toast.error(error.response.data.error);
      } else {
        toast.error("Erro inesperado");
      }
    }
  };

  // ---------- MODELOS ----------
  const listarModeloVeiculo = async (id: number) => {
    try {
      const response = await api.get("/Veiculo/listar-modelos", {
        params: { idcTipoVeiculo: id },
      });
      setModelosVeiculo(response.data);
    } catch (error) {
      setModelosVeiculo([]);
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

      if (currentModelo.idcModeloVeiculo) {
        const response = await api.put(
          `/Veiculo/atualizarModeloVeiculo/${currentModelo.idcModeloVeiculo}`,
          dados
        );
        toast.success(response.data.message);
      } else {
        const response = await api.post("/Veiculo/cadastrarModeloVeiculo", dados);
        toast.success(response.data.message);
      }

      setOpenModeloDialog(false);
      if (currentModelo.idcTipoVeiculo) {
        listarModeloVeiculo(currentModelo.idcTipoVeiculo);
      }
    } catch (error: any) {
      toast.error(error);
    }
  };

  const deleteModeloVeiculo = async (id: number) => {
    const result = await MySwal.fire({
      title: t("tela_modelo_veiculo.confirmar_exclusao_titulo"),
      text: t("tela_modelo_veiculo.confirmar_exclusao_texto"),
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: t("tela_modelo_veiculo.confirmar_exclusao_confirmar"),
      cancelButtonText: t("tela_modelo_veiculo.confirmar_exclusao_cancelar"),
    });

    if (!result.isConfirmed) return;

    try {
      const response = await api.delete(`/Veiculo/excluirModeloVeiculo/${id}`);
      if (idcTipoVeiculoSelecionado !== "") {
        listarModeloVeiculo(idcTipoVeiculoSelecionado as number);
      }
      toast.success(t(response.data.message));
    } catch (error: any) {
      console.log(error);
      if (error.response && error.response.data) {
        toast.error(error.response.data.error);
      }
    }
  };

  // ---------- EFFECTS ----------
  useEffect(() => {
    listarTipoVeiculo();
  }, []);

  useEffect(() => {
    if (idcTipoVeiculoSelecionado !== "") {
      listarModeloVeiculo(idcTipoVeiculoSelecionado as number);
    } else {
      setModelosVeiculo([]);
    }
  }, [idcTipoVeiculoSelecionado]);

  // ---------- RENDER ----------
  return (
    <Box sx={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      <Navbar />
      <Box
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          height: "100vh",
          overflow: "hidden",
        }}
      >
        <PageHeader title={t("tela_modelo_veiculo.titulo")} />

        <Box
          component="main"
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: "row",
            gap: 3,
            pt: 2,
            pb: { xs: 1, sm: 2, md: 2 },
            px: { xs: theme.spacing(1), sm: theme.spacing(2), md: theme.spacing(2.5) },
            overflow: "hidden",
          }}
        >
          {/* -------- TIPOS -------- */}
          <Paper
            sx={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              padding: 2,
            }}
          >
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6">{t("tela_tipo_veiculo.titulo")}</Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => {
                  setCurrentTipo({});
                  setOpenTipoDialog(true);
                }}
              >
                {t("tela_tipo_veiculo.adicionar")}
              </Button>
            </Box>

            <List dense sx={{ flexGrow: 1, overflowY: "auto" }}>
              {tiposVeiculo.length > 0 ? (
                tiposVeiculo.map((item) => (
                  <ListItem
                    key={item.idcTipoVeiculo}
                    secondaryAction={
                      <>
                        <IconButton
                          edge="end"
                          aria-label="edit"
                          onClick={() => {
                            setCurrentTipo(item);
                            setOpenTipoDialog(true);
                          }}
                          color="primary"
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          edge="end"
                          aria-label="delete"
                          onClick={() => deleteTipoVeiculo(item.idcTipoVeiculo)}
                          color="error"
                        >
                          <DeleteIcon />
                        </IconButton>
                      </>
                    }
                  >
                    <ListItemText primary={item.nomeTipoVeiculo} />
                  </ListItem>
                ))
              ) : (
                <Typography variant="body2" color="textSecondary">
                  Nenhum tipo de veículo cadastrado
                </Typography>
              )}
            </List>
          </Paper>

          {/* -------- MODELOS -------- */}
          <Paper
            sx={{
              flex: 2,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              padding: 2,
            }}
          >
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <FormControl sx={{ minWidth: 250 }}>
                <InputLabel id="select-tipo-label">
                  {t("tela_modelo_veiculo.selecioneTipo")}
                </InputLabel>
                <Select
                  labelId="select-tipo-label"
                  value={idcTipoVeiculoSelecionado}
                  onChange={(e) =>
                    setIdcTipoVeiculoSelecionado(e.target.value as number | "")
                  }
                >
                  <MenuItem value="">
                    <em>-- {t("tela_modelo_veiculo.selecione")} --</em>
                  </MenuItem>
                  {tiposVeiculo.map((tipo) => (
                    <MenuItem key={tipo.idcTipoVeiculo} value={tipo.idcTipoVeiculo}>
                      {tipo.nomeTipoVeiculo}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => {
                  setCurrentModelo({
                    idcTipoVeiculo:
                      idcTipoVeiculoSelecionado === "" ? undefined : idcTipoVeiculoSelecionado,
                  });
                  setOpenModeloDialog(true);
                }}
                disabled={idcTipoVeiculoSelecionado === ""}
              >
                {t("tela_modelo_veiculo.adicionar")}
              </Button>
            </Box>

            <List dense sx={{ flexGrow: 1, overflowY: "auto" }}>
              {modelosVeiculo.length > 0 ? (
                modelosVeiculo.map((item) => (
                  <ListItem
                    key={item.idcModeloVeiculo}
                    secondaryAction={
                      <>
                        <IconButton
                          edge="end"
                          aria-label="edit"
                          onClick={() => {
                            setCurrentModelo(item);
                            setOpenModeloDialog(true);
                          }}
                          color="primary"
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          edge="end"
                          aria-label="delete"
                          onClick={() => deleteModeloVeiculo(item.idcModeloVeiculo)}
                          color="error"
                        >
                          <DeleteIcon />
                        </IconButton>
                      </>
                    }
                  >
                    <ListItemText
                      primary={item.nomeModeloVeiculo}
                      secondary={`Peso: ${item.pesoMax ?? "-"} / Volume: ${
                        item.volumeMax ?? "-"
                      } / Ordem: ${item.ordemMax ?? "-"} / Valor: ${item.valorMax ?? "-"}`}
                    />
                  </ListItem>
                ))
              ) : (
                <Typography variant="body2" color="textSecondary">
                  {idcTipoVeiculoSelecionado
                    ? t("tela_modelo_veiculo.nenhum_modelo")
                    : t("tela_modelo_veiculo.selecioneTipo")}
                </Typography>
              )}
            </List>
          </Paper>
        </Box>

        {/* Dialog Tipo */}
        <Dialog open={openTipoDialog} onClose={() => setOpenTipoDialog(false)}>
          <DialogTitle>{currentTipo.idcTipoVeiculo ? "Editar Tipo" : "Novo Tipo"}</DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              label="Nome do Tipo"
              fullWidth
              variant="outlined"
              value={currentTipo.nomeTipoVeiculo || ""}
              onChange={(e) =>
                setCurrentTipo({ ...currentTipo, nomeTipoVeiculo: e.target.value })
              }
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

        {/* Dialog Modelo */}
        <Dialog
          open={openModeloDialog}
          onClose={() => setOpenModeloDialog(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            {currentModelo.idcModeloVeiculo
              ? t("tela_modelo_veiculo.form.editar")
              : t("tela_modelo_veiculo.form.novo")}
          </DialogTitle>
          <DialogContent>
            <Box display="flex" gap={2} mt={1} flexWrap="wrap">
              <FormControl fullWidth sx={{ mt: 2, mb: 2, minWidth: 150 }}>
                <InputLabel>{t("tela_modelo_veiculo.form.tipoVeiculo")}</InputLabel>
                <Select
                  value={currentModelo.idcTipoVeiculo || ""}
                  onChange={(e) =>
                    setCurrentModelo({
                      ...currentModelo,
                      idcTipoVeiculo: e.target.value as number,
                    })
                  }
                  disabled={!!currentModelo.idcModeloVeiculo}
                >
                  {tiposVeiculo.map((tipo) => (
                    <MenuItem key={tipo.idcTipoVeiculo} value={tipo.idcTipoVeiculo}>
                      {tipo.nomeTipoVeiculo}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box display="flex" gap={2} mt={1} flexWrap="wrap">
              <TextField
                margin="dense"
                label={t("tela_modelo_veiculo.form.nomeModelo")}
                fullWidth
                variant="outlined"
                value={currentModelo.nomeModeloVeiculo || ""}
                onChange={(e) =>
                  setCurrentModelo({ ...currentModelo, nomeModeloVeiculo: e.target.value })
                }
              />
              <TextField
                margin="dense"
                label={t("tela_modelo_veiculo.form.peso")}
                variant="outlined"
                type="number"
                value={currentModelo.pesoMax ?? ""}
                onChange={(e) =>
                  setCurrentModelo({ ...currentModelo, pesoMax: Number(e.target.value) })
                }
              />
            </Box>

            <Box display="flex" gap={2} mt={1} flexWrap="wrap">
              <TextField
                margin="dense"
                label={t("tela_modelo_veiculo.form.quantidadeOrdem")}
                variant="outlined"
                type="number"
                value={currentModelo.ordemMax ?? ""}
                onChange={(e) =>
                  setCurrentModelo({ ...currentModelo, ordemMax: Number(e.target.value) })
                }
              />
              <TextField
                margin="dense"
                label={t("tela_modelo_veiculo.form.volumeMaximo")}
                variant="outlined"
                type="number"
                value={currentModelo.volumeMax ?? ""}
                onChange={(e) =>
                  setCurrentModelo({ ...currentModelo, volumeMax: Number(e.target.value) })
                }
              />
            </Box>

            <Box display="flex" gap={2} mt={1} flexWrap="wrap">
              <TextField
                margin="dense"
                label={t("tela_modelo_veiculo.form.valorMaximo")}
                type="number"
                variant="outlined"
                value={currentModelo.valorMax ?? ""}
                onChange={(e) =>
                  setCurrentModelo({ ...currentModelo, valorMax: Number(e.target.value) })
                }
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenModeloDialog(false)}>
              {t("tela_modelo_veiculo.acoes.cancelar")}
            </Button>
            <Button
              onClick={saveModeloVeiculo}
              disabled={!currentModelo.nomeModeloVeiculo || !currentModelo.idcTipoVeiculo}
              variant="contained"
            >
              {t("tela_modelo_veiculo.acoes.salvar")}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
};

export default ModeloVeiculoPage;
