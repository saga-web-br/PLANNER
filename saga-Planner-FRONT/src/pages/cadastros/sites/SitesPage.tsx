/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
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
import Navbar from "../../../components/Navbar/Navbar";
import api from "../../../services/api";
import { idEmpresa, MySwal } from "../../../services/globals";
import { ISite } from "../../../interfaces/site";
import { SiteForm } from "../../../components/SiteForm/SiteForm";
import { toast } from "react-toastify";
import { PageHeader } from "../../../components/PageHeader";
import { LogoCarregamento } from "../../../components/LogoCarregamento/LogoCarregamento";
import { Column, CustomTable } from "../../../components/Table/GenericTable";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import HubIcon from "@mui/icons-material/Hub";
import StyledPaper from "../../../components/StyledPaper";
import { useTranslation } from "react-i18next";
import { DialogConectorWms } from "@/features/wms/DialogConectorWms";
import { lerSessao } from "@/features/agendamento/sessao";
import { PerfilUsuario } from "@/features/agendamento/types";

const SitesPage: React.FC = () => {
  const theme = useTheme();
  const { t } = useTranslation(); // Hook de tradução

  const [searchText, setSearchText] = useState("");
  const [sites, setSites] = useState<ISite[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [currentSite, setCurrentSite] = useState<ISite | null>(null);
  const [isEditingSite, setIsEditingSite] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [page, setPage] = useState(0);
  const siteID = localStorage.getItem("SITE_ID")
  const [siteConector, setSiteConector] = useState<{ idcSite: number; nome: string } | null>(null);
  const administrador = lerSessao().idTipoUsuario === PerfilUsuario.OperadorCD;

  const listarSites = async () => {
    setCarregando(true);
    try {
      const response = await api.get("/Site", {
        params: { idcSite: siteID }
      });
      setSites(response.data);
      console.log(response);
    } catch (error) {
      console.error("Erro ao carregar sites:", error);
      toast.error(t("tela_sites.mensagens.erro_carregar"));
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    listarSites();
  }, []);

  const handleAddSite = () => {
    setCurrentSite(null);
    setIsEditingSite(false);
    setOpenDialog(true);
  };

  const handleEditSite = async (site: ISite) => {
    try {
      setCurrentSite(site);
      setIsEditingSite(true);
      setOpenDialog(true);
    } catch (error) {
      console.error("Erro ao buscar site:", error);
      toast.error(t("tela_sites.mensagens.erro_carregar"));
    }
  };

  const handleDeleteSite = async (id: number | undefined) => {
    const result = await MySwal.fire({
      title: t("tela_sites.dialogo.confirmar_exclusao_titulo"),
      text: t("tela_sites.dialogo.confirmar_exclusao_texto"),
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: t("tela_sites.dialogo.confirmar_exclusao_confirmar"),
      cancelButtonText: t("tela_sites.dialogo.confirmar_exclusao_cancelar"),
    });

    if (!result.isConfirmed) return;

    try {
      const response = await api.delete("/site/deletar-site", { params: { id } });
      toast.success(response.data.message);
      setSites((prev) => prev.filter((site) => site.idcSite !== id));

      if (sites.length === 1 && page > 0) {
        setPage(page - 1);
      }
    } catch (error) {
      toast.error(t("tela_sites.mensagens.erro_deletar"));
      console.error("Erro ao deletar site:", error);
    }
  };

  const handleSubmitSite = async (
    formSite: ISite,
    file: File | null,
    file2: File | null
  ) => {
    try {
      const formData = new FormData();
      Object.entries(formSite).forEach(([key, value]) => {
        if (value !== undefined) formData.append(key, String(value));
      });

      if (file) formData.append("ImagemTotem", file);
      if (file2) formData.append("ImagemTotem2", file2);
      formData.append("idcEmpresa", String(idEmpresa));

      if (isEditingSite) {
        const response = await api.put(`/Site/atualizar-site/${currentSite?.idcSite}`, formData, {
          headers: { "Content-Type": "multipart/form-data" }
        });
        toast.success(response.data.message);
      } else {
        const response = await api.post("/Site/cadastrar", formData, {
          headers: { "Content-Type": "multipart/form-data" }
        });
        toast.success(response.data.message);
      }

      listarSites();
      setOpenDialog(false);
    } catch (error: any) {
      console.error("Erro ao salvar site:", error);
      toast.error(error);
    }
  };

  const sitesFiltrados = sites.filter((site) =>
    site.codigoSite.toLowerCase().includes(searchText.toLowerCase()) ||
    (site.nomeSite ?? "").toLowerCase().includes(searchText.toLowerCase()) ||
    (site.endereco || "").toLowerCase().includes(searchText.toLowerCase()) ||
    (site.descricaoSite || "").toLowerCase().includes(searchText.toLowerCase())
  );

  const colunaSite: Column<ISite>[] = [
    {
      key: "acoes" as keyof ISite,
      label: t("tela_sites.colunas.acoes"),
      align: "center",
      minWidth: 100,
      render: (_, row) => (
        <Box sx={{ display: "flex", gap: 0.5, justifyContent: "center" }}>
          <IconButton onClick={() => handleEditSite(row)} color="primary" size="small">
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton onClick={() => handleDeleteSite(row.idcSite)} color="error" size="small">
            <DeleteIcon fontSize="small" />
          </IconButton>
          {administrador && (
            <IconButton
              onClick={() => setSiteConector({ idcSite: row.idcSite!, nome: row.nomeSite || row.codigoSite })}
              size="small"
              title={t("tela_sites.conector_wms")}
              aria-label={t("tela_sites.conector_wms")}
            >
              <HubIcon fontSize="small" />
            </IconButton>
          )}
        </Box>
      )
    },
    { key: "codigoSite", label: t("tela_sites.colunas.codigo"), sortable: true, minWidth: 100 },
    { key: "nomeSite", label: t("tela_sites.colunas.nome"), sortable: true, minWidth: 150 },
    { key: "endereco", label: t("tela_sites.colunas.endereco"), sortable: true, minWidth: 200 },
    { key: "latitude", label: t("tela_sites.colunas.latitude"), sortable: true, minWidth: 100 },
    { key: "longitude", label: t("tela_sites.colunas.longitude"), sortable: true, minWidth: 100 },
    { key: "descricaoSite", label: t("tela_sites.colunas.descricao"), sortable: true, minWidth: 150 },    
  ];

  if (carregando) return <LogoCarregamento />;

  return (
    <Box sx={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      <Navbar />
      <Box sx={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <PageHeader title={t("tela_sites.titulo_pagina")} />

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
          <StyledPaper sx={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", margin: 0 }}>
            <Box sx={{ flexShrink: 0, paddingBottom: "10px", borderBottom: "1px solid #e0e0e0" }}>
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
                    placeholder={t("tela_sites.buscar_site")}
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
                    onClick={handleAddSite}
                    sx={{
                      textTransform: "none",
                      whiteSpace: "nowrap",
                      minWidth: { xs: "100%", sm: "auto" },
                    }}
                  >
                    {t("tela_sites.novo_site")}
                  </Button>
                </Box>
              </Box>
            </Box>

            <Box sx={{ flex: 1, overflow: "hidden" }}>
              <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
                <Box sx={{ flex: 1, overflow: "auto" }}>
                  <CustomTable data={sitesFiltrados} columns={colunaSite} maxHeight="100%" />
                  {sitesFiltrados.length === 0 && searchText && (
                    <Box sx={{ p: 4, textAlign: "center" }}>
                      <Typography variant="body1" color="text.secondary">
                        {t("tela_sites.nenhum_site_encontrado", { texto: searchText })}
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Box>
            </Box>
          </StyledPaper>
        </Box>

        <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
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
            {currentSite ? t("tela_sites.editar_site") : t("tela_sites.cadastrar_site")}
          </DialogTitle>
          <DialogContent>
            <SiteForm
              site={currentSite}
              onSubmit={handleSubmitSite}
              onCancel={() => setOpenDialog(false)}
            />
          </DialogContent>
        </Dialog>

        <DialogConectorWms site={siteConector} onFechar={() => setSiteConector(null)} />
      </Box>
    </Box>
  );
};

export default SitesPage;
