/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  Typography,
  InputAdornment,
  TextField,
  useTheme,
} from "@mui/material";
import { Add, Search as SearchIcon } from "@mui/icons-material";
import { useTranslation } from "react-i18next";
import api from "../../../services/api";
import { MySwal } from "../../../services/globals";
import { ITipoLocal, ILocal } from "../../../interfaces/local";
import { LocalForm } from "../../../components/LocalForm/LocalForm";
import { toast } from "react-toastify";
import { PageHeader } from "../../../components/PageHeader";
import { LogoCarregamento } from "../../../components/LogoCarregamento/LogoCarregamento";
import { Column, CustomTable } from "../../../components/Table/GenericTable";
import Navbar from "../../../components/Navbar/Navbar";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import StyledPaper from "../../../components/StyledPaper";

const LocaisPage: React.FC = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const [locais, setLocais] = useState<ILocal[]>([]);
  const [tipoLocal, setTipoLocal] = useState<ITipoLocal[]>([]);
  const [currentLocal, setCurrentLocal] = useState<ILocal | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [page, setPage] = useState(0);
  const siteID = localStorage.getItem("SITE_ID")

  const listarLocais = async () => {
    setCarregando(true);
    try {
      const response = await api.get("/Locais/listar-locais", {
        params: { idcSite: siteID },
      });
      setLocais(response.data);
    } catch (error) {
      console.error("Erro ao carregar locais:", error);
      toast.error(t("tela_locais.page.mensagens.erro_carregar"));
    } finally {
      setCarregando(false);
    }
  };

  const listarTipoLocal = async () => {
    try {
      const response = await api.get("/Locais/listar-tipos");
      setTipoLocal(response.data);
    } catch (error) {
      console.error("Erro ao carregar tipos de local:", error);
      toast.error(t("tela_locais.page.mensagens.erro_tipo_local"));
    }
  };

  const handleAddLocal = () => {
    setCurrentLocal(null);
    setIsEditing(false);
    setOpenDialog(true);
  };

  const handleEditLocal = (local: ILocal) => {
    setCurrentLocal(local);
    setIsEditing(true);
    setOpenDialog(true);
  };

  const handleDeleteLocal = async (id: number | undefined, codigoLocal: string) => {
    const result = await MySwal.fire({
      title: codigoLocal + " - " + t("tela_locais.page.confirmar_exclusao"),
      text: t("tela_locais.page.acao_irreversivel"),
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: t("tela_locais.page.sim_deletar"),
      cancelButtonText: t("tela_locais.page.cancelar"),
    });

    if (!result.isConfirmed) return;

    try {
      const response = await api.delete(`/locais/deletar-local/${id}`, {
        params: {id}
      });
      setLocais((prev) => prev.filter((local) => local.idcLocal !== id));
      if (locais.length === 1 && page > 0) {
        setPage(page - 1);
      }
      toast.success(response.data.message);
    } catch (error:any) {
      toast.error(error);
    }
  };

  const handleSubmitLocal = async (formLocal: ILocal) => {
    try {
      if (isEditing) {
        const response = await api.put(
          `/locais/atualizar-local/${formLocal.idcLocal}`,
          formLocal
        );
        const localAtualizado = response.data.localExistente;
        setLocais((prev) =>
          prev.map((m) =>
            m.idcLocal === localAtualizado.idcLocal
              ? localAtualizado
              : m
          )
        );
        toast.success(response.data.message);
      } else {
        const dados = {
          ...formLocal,
          idcSite: siteID,
        };
        const response = await api.post("/locais/cadastrar-local", dados);
        setLocais((prev) => [...prev, response.data.localCadastrado]);
        toast.success(response.data.message);
      }
      setOpenDialog(false);
    } catch (error: any) {
      toast(error)
    }
  };

  const locaisFiltrados = locais.filter(
    (local) =>
      local.codigoLocal.toLowerCase().includes(searchText.toLowerCase()) ||
      local.nomeLocal.toLowerCase().includes(searchText.toLowerCase()) ||
      (local.tipoLocal || "").toLowerCase().includes(searchText.toLowerCase())
  );

  const colunaLocal: Column<ILocal>[] = [
    {
      key: "acoes" as keyof ILocal,
      label: t("tela_locais.page.tabela.acoes"),
      align: "center",
      minWidth: 100,
      render: (_, row) => (
        <Box sx={{ display: "flex", gap: 0.5, justifyContent: "center" }}>
          <IconButton
            onClick={() => handleEditLocal(row)}
            aria-label="editar"
            color="primary"
            size="small"
          >
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton
            onClick={() => handleDeleteLocal(row.idcLocal, row.codigoLocal)}
            aria-label="deletar"
            color="error"
            size="small"
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Box>
      ),
    },
    {
      key: "codigoLocal",
      label: t("tela_locais.page.tabela.codigo"),
      sortable: true,
      minWidth: 100,
      render: (value) => (
        <Typography
          variant="body2"
          sx={{
            fontSize: { xs: "0.75rem", sm: "0.875rem" },
            fontWeight: "bold",
          }}
        >
          {value}
        </Typography>
      ),
    },
    {
      key: "nomeLocal",
      label: t("tela_locais.page.tabela.nome"),
      sortable: true,
      minWidth: 150,
      render: (value) => (
        <Typography
          variant="body2"
          sx={{ fontSize: { xs: "0.75rem", sm: "0.875rem" } }}
        >
          {value}
        </Typography>
      ),
    },
    {
      key: "tipoLocal",
      label: t("tela_locais.page.tabela.tipo_local"),
      sortable: true,
      minWidth: 120,
      render: (value) => (
        <Typography
          variant="body2"
          sx={{ fontSize: { xs: "0.75rem", sm: "0.875rem" } }}
        >
          {value || "-"}
        </Typography>
      ),
    },
    {
      key: "latitude",
      label: t("tela_locais.page.tabela.latitude"),
      sortable: true,
      minWidth: 100,
      render: (value) => value || "-",
    },
    {
      key: "longitude",
      label: t("tela_locais.page.tabela.longitude"),
      sortable: true,
      minWidth: 100,
      render: (value) => value || "-",
    },
    {
      key: "quantidadeMaxVeiculo",
      label: t("tela_locais.page.tabela.qtd_max_veiculos"),
      sortable: true,
      minWidth: 130,
      render: (value) => value || "-",
    },
    {
      key: "nroSequenciaEntrada",
      label: t("tela_locais.page.tabela.seq_entrada"),
      sortable: true,
      minWidth: 110,
      render: (value) => value || "-",
    },
  ];

  useEffect(() => {
    listarLocais();
    listarTipoLocal();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (carregando) {
    return <LogoCarregamento />;
  }

  return (
    <Box sx={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      <Navbar />
      <Box
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <PageHeader title={t("tela_locais.page.titulo")} />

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
          <StyledPaper
            sx={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              margin: 0,
            }}
          >
            <Box
              sx={{
                flexShrink: 0,
                paddingBottom: "10px",
                borderBottom: "1px solid #e0e0e0",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", sm: "row" },
                  gap: { xs: 1.5, sm: 2 },
                  alignItems: { xs: "stretch", sm: "center" },
                  justifyContent: "space-between",
                }}
              >
                <Box sx={{ flex: 1 }} />
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: { xs: "column", sm: "row" },
                    gap: { xs: 1.5, sm: 2 },
                    alignItems: "stretch",
                  }}
                >
                  <TextField
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder={t("tela_locais.page.buscar_local")}
                    variant="outlined"
                    size="small"
                    sx={{
                      width: { xs: "100%", sm: "280px", md: "320px" },
                      "& .MuiOutlinedInput-root": {
                        backgroundColor: "#fff",
                        borderRadius: "4px",
                      },
                    }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon fontSize="small" />
                        </InputAdornment>
                      ),
                    }}
                  />
                  <Button
                    variant="contained"
                    startIcon={<Add />}
                    onClick={handleAddLocal}
                    sx={{
                      textTransform: "none",
                      whiteSpace: "nowrap",
                      minWidth: { xs: "100%", sm: "auto" },
                    }}
                  >
                    {t("tela_locais.page.novo_local")}
                  </Button>
                </Box>
              </Box>
            </Box>

            <Box sx={{ flex: 1, overflow: "hidden" }}>
              <Box
                sx={{
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <Box sx={{ flex: 1, overflow: "auto" }}>
                  <CustomTable
                    data={locaisFiltrados}
                    columns={colunaLocal}
                    maxHeight="100%"
                  />
                  {locaisFiltrados.length === 0 && searchText && (
                    <Box sx={{ p: 4, textAlign: "center" }}>
                      <Typography variant="body1" color="text.secondary">
                        {t("tela_locais.page.nenhum_local", {
                          search: searchText,
                        })}
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Box>
            </Box>
          </StyledPaper>
        </Box>

        <Dialog
          open={openDialog}
          onClose={() => setOpenDialog(false)}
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
            {currentLocal
              ? t("tela_locais.page.editar_local")
              : t("tela_locais.page.adicionar_local")}
          </DialogTitle>
          <DialogContent>
            <LocalForm
              local={currentLocal}
              onSubmit={handleSubmitLocal}
              onCancel={() => setOpenDialog(false)}
              tipoLocal={tipoLocal}
            />
          </DialogContent>
        </Dialog>
      </Box>
    </Box>
  );
};

export default LocaisPage;
