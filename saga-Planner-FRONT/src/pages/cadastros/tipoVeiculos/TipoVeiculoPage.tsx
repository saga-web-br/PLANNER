/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import {
  Button,
  TextField,
  Paper,
  Typography,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  useTheme,
} from "@mui/material";
import { Edit as EditIcon, Delete as DeleteIcon, Add as AddIcon } from "@mui/icons-material";
import api from "../../../services/api";
import { idEmpresa, MySwal } from "../../../services/globals";
import { toast } from "react-toastify";
import { ITipo } from "../../../interfaces/veiculo";
import { t } from "i18next";
import Navbar from "../../../components/Navbar/Navbar";
import { PageHeader } from "../../../components/PageHeader";
import { Input } from "reactstrap";

const TipoVeiculoPage: React.FC = () => {
  const theme = useTheme();
  const [tipoVeiculo, setTipoVeiculo] = useState("");
  const [tiposVeiculo, setTiposVeiculo] = useState<ITipo[]>([]);
  const [openTipoDialog, setOpenTipoDialog] = useState(false);
  const [currentTipo, setCurrentTipo] = useState<Partial<ITipo>>({});

  const listarTipoVeiculo = async () => {
    try {
      const response = await api.get("/Veiculo/listar-tipos");
      setTiposVeiculo(response.data);
    } catch (error) {
      toast.error("Erro ao carregar tipos de veículo");
      console.error(error);
    }
  };

  useEffect(() => {
    listarTipoVeiculo();
  }, []);

  const openEditTipoDialog = (tipo: ITipo) => {
    setCurrentTipo(tipo);
    setOpenTipoDialog(true);
  };

  const saveTipoVeiculo = async () => {
    try {
      if (currentTipo.idcTipoVeiculo) {
        const dados = {
          nomeTipoVeiculo: currentTipo.nomeTipoVeiculo,
          idcEmpresa: idEmpresa,
        };
        await api.put(
          `/Veiculo/atualizarTipoVeiculo/${currentTipo.idcTipoVeiculo}`,
          dados
        );
        toast.success("Tipo atualizado com sucesso!");
      } else {
        const dados = {
          nomeTipoVeiculo: tipoVeiculo,
          idcEmpresa: idEmpresa,
        };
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
      const response = await api.delete(`/Veiculo/excluirTipoVeiculo/${id}`);
      setTiposVeiculo((prev) =>
        prev.filter((tipoVeiculo) => tipoVeiculo.idcTipoVeiculo !== id)
      );
      toast.success(t(response.data.message));
    } catch (error: any) {
      console.log(error);
      if (error.response && error.response.data) {
        toast.error(error.response.data.error);
      } else {
        toast.error("Erro inesperado");
      }
    }
  };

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
        <PageHeader title={t("tela_tipo_veiculo.titulo")}/>

        <Box
          component="main"
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            pt: 2,
            pb: { xs: 1, sm: 2, md: 2 },
            px: { xs: theme.spacing(1), sm: theme.spacing(2), md: theme.spacing(2.5) },
            overflow: "hidden",
          }}
        >

      <Paper
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          width: "50%",
          margin: 0,
        }}
      >
      
      <Box sx={{ mt: 3, ml: 5, display: "flex", flexDirection: "row", gap: 2, alignItems: "center" }}>
      <Input
          style={{ width: 200 }}
          value={tipoVeiculo}
          onChange={(e) => {
            setTipoVeiculo(e.target.value)
          }}
        />
      <Button
        variant="contained"
        startIcon={<AddIcon />}
        onClick={saveTipoVeiculo}
      >
        {t("tela_tipo_veiculo.adicionar")}
      </Button>
      </Box>

      <List dense sx={{ maxHeight: 500, overflow: "auto", ml: 5, mt: 4 }}>
        {tiposVeiculo.length > 0 ? (
          tiposVeiculo.map((item) => (
            <ListItem
              key={item.idcTipoVeiculo}
              style={{ width: "90%"}}
              secondaryAction={
                <>
                  <IconButton
                    edge="end"
                    aria-label="edit"
                    onClick={() => openEditTipoDialog(item)}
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
              sx={{
                "&:hover": { backgroundColor: "action.hover" },
                mb: 1,
                borderRadius: 1,
                bgcolor: "background.paper",
              }}
            >
              <ListItemText
                primary={item.nomeTipoVeiculo}
                primaryTypographyProps={{ fontWeight: "medium" }}
              />
            </ListItem>
          ))
        ) : (
          <Typography variant="body2" color="textSecondary">
            Nenhum tipo de veículo cadastrado
          </Typography>
        )}
      </List>

      {/* Dialog */}
      <Dialog open={openTipoDialog} onClose={() => setOpenTipoDialog(false)}>
        <DialogTitle>{"Editar Tipo"}</DialogTitle>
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
    </Paper>
    </Box>
    </Box>
    </Box>
);
};

export default TipoVeiculoPage;
