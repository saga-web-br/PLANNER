/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import { DownloadOutlined, FileUploadOutlined } from "@mui/icons-material";
import * as XLSX from "xlsx";
import Navbar from "../../../components/Navbar/Navbar";
import {
  Box,
  Button,
  TextField,  
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Typography,
  InputAdornment,
  useTheme,
} from "@mui/material";
import { Add, Search as SearchIcon } from "@mui/icons-material";
import api from "../../../services/api";
import { toast } from "react-toastify";
import { idEmpresa, MySwal } from "../../../services/globals";
import { PageHeader } from "../../../components/PageHeader";
import { Column, CustomTable } from "../../../components/Table/GenericTable";
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { LogoCarregamento } from "../../../components/LogoCarregamento/LogoCarregamento";
import StyledPaper from "../../../components/StyledPaper";
import { useTranslation } from "react-i18next";

interface ITransportadora {
  idcTransportadora?: number;
  idcEmpresa: number;
  codigoProprietario: string;
  nomeTransportadora?: string;
  dataCriacao?: string;
  numeroCelular1?: string;
  numeroCelular2?: string;
  email?: string;
  codigoIdtProprietario?: string;
  codigoDst?: number;
  observacao?: string;
  idcTipoMensagem?: number;
  mensagemWeb?: string;
}

const initialTransportadoraState: ITransportadora = {
  codigoProprietario: "",
  nomeTransportadora: "",
  numeroCelular1: "",
  numeroCelular2: "",
  email: "",
  codigoIdtProprietario: "",
  codigoDst: 1,
  idcTipoMensagem: 1,
  observacao: "",
  dataCriacao: undefined,
  idcEmpresa: idEmpresa
};

const TransportadoraPage: React.FC = () => {
  const theme = useTheme();
  const { t } = useTranslation();
  const [searchText, setSearchText] = useState("");
  const [transportadoras, setTransportadoras] = useState<ITransportadora[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [currentTransportadora, setCurrentTransportadora] = useState<ITransportadora>(
    initialTransportadoraState,
  );
  const [isEditing, setIsEditing] = useState(false);
  const [carregando, setCarregando] = useState(true);

  const listarDadosTransportadora = async (): Promise<void> => {
    try {
      setCarregando(true);
      const response = await api.get<ITransportadora[]>("/transportadora", {
        params: { idcEmpresa: idEmpresa },
      });
      const TransportadorasFormatadas = response.data.map((transportadora) => {
        const validade = transportadora.dataCriacao;
        return {
          ...transportadora,
          dataCriacao:
            validade && validade !== "0001-01-01T00:00:00"
              ? new Date(validade).toLocaleDateString("pt-BR")
              : undefined,
        };
      });
      setTransportadoras(TransportadorasFormatadas);
    } catch (error) {
      console.error(t("tela_transportadora.page.mensagens.erro_carregar"), error);
      toast.error(t("tela_transportadora.page.mensagens.erro_carregar"));
    } finally {
      setCarregando(false);
    }
  };

  const handleAddTransportadora = () => {
    setCurrentTransportadora(initialTransportadoraState);
    setIsEditing(false);
    setOpenDialog(true);
  };

  const handleEditTransportadora = (transportadora: ITransportadora) => {
    setCurrentTransportadora({
      ...transportadora,
      dataCriacao: transportadora.dataCriacao
        ? transportadora.dataCriacao.toString().split("T")[0]
        : "",
    });
    setIsEditing(true);
    setOpenDialog(true);
  };

  const handleDeleteTransportadora = async (id: number | undefined) => {
    const result = await MySwal.fire({
      title: t("tela_transportadora.page.confirmar_exclusao"),
      text: t("tela_transportadora.page.acao_irreversivel"),
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: t("tela_transportadora.page.sim_deletar"),
      cancelButtonText: t("tela_transportadora.page.cancelar"),
    });
  
    if (!result.isConfirmed) return;
  
    try {
      await api.delete("/transportadora", {
        params: { id },
      });
  
      setTransportadoras((prev) =>
        prev.filter((transportadora) => transportadora.idcTransportadora !== id),
      );
      toast.success(t("tela_transportadora.page.mensagens.sucesso_exclusao"));
    } catch (error: any) {
      if (error.response && error.response.data?.mensagem) {
        toast.error(error.response.data?.mensagem);
      } else {
        toast.error(t("tela_transportadora.page.mensagens.erro_exclusao"));
      }
    }
  };
  

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;

    let newValue = value;

    if (name === "numeroCelular1" || name === "numeroCelular2") {
      newValue = formatPhoneNumber(value);
    }

    setCurrentTransportadora((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : newValue,
    }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
  
    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: "array" });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      // Convertendo para JSON
      const jsonData: any[] = XLSX.utils.sheet_to_json(worksheet);
      // Mapeando os campos da planilha para seu modelo ITransportadora
      const novasTransportadoras: ITransportadora[] = jsonData.map((item) => ({
        idcEmpresa: idEmpresa,
        codigoProprietario: item["Codigo"] || "",
        nomeTransportadora: item["Nome"] || "",
        numeroCelular1: item["Telefone1"] || "",
        numeroCelular2: item["Telefone2"] || "",
        email: item["Email"] || "",
        codigoIdtProprietario: item["CodigoIdt"] || "",
        observacao: item["Observacao"] || "",
      }));
  
      // Exemplo 1 – Apenas adiciona localmente na tabela
      setTransportadoras((prev) => [...prev, ...novasTransportadoras]);
      console.log(novasTransportadoras);
      for (const transportadora of novasTransportadoras) {
        await api.post("/transportadora", transportadora);
      }
  
      toast.success("Planilha importada com sucesso!");
    } catch (error) {
      console.error("Erro ao importar planilha:", error);
      toast.error("Erro ao importar planilha!");
    }
  };

  function formatPhoneNumber(value: string): string {
    const cleaned = value.replace(/\D/g, "");
    if (cleaned.length <= 2) return `(${cleaned}`;
    if (cleaned.length <= 7)
      return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2)}`;
    if (cleaned.length <= 11)
      return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7)}`;

    return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7, 11)}`;
  }

  const formatarData = (data: string) => {
    return new Date(data).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const handleSubmit = async () => {
    try {
      if (isEditing && currentTransportadora.idcTransportadora) {
        const response = await api.put(
          `/transportadora/${currentTransportadora.idcTransportadora}`,
          currentTransportadora,
        );
        setTransportadoras((prev) =>
          prev.map((m) =>
            m.idcTransportadora === currentTransportadora.idcTransportadora
              ? currentTransportadora
              : m,
          ),
        );
        toast.success(response.data.message);
      } else {
        const response = await api.post("/transportadora", currentTransportadora);
        const novaTransportadora = {
          ...response.data.transportadora,
          dataCriacao: formatarData(response.data.transportadora.dataCriacao),
        };
  
        setTransportadoras((prev) => [...prev, novaTransportadora]);
        toast.success(response.data.message);
      }
      setOpenDialog(false);
    } catch (error: any) {
      toast.error(error);
    }
  };

  useEffect(() => {
    listarDadosTransportadora();
  }, []);

  // Filtro de busca local
  const transportadorasFiltradas = transportadoras.filter((transportadora) =>
    transportadora.codigoProprietario.toLowerCase().includes(searchText.toLowerCase()) ||
    (transportadora.nomeTransportadora || "").toLowerCase().includes(searchText.toLowerCase()) ||
    (transportadora.numeroCelular1 || "").includes(searchText) ||
    (transportadora.email || "").toLowerCase().includes(searchText.toLowerCase()) ||
    (transportadora.codigoIdtProprietario || "").toLowerCase().includes(searchText.toLowerCase())
  );

  const columns: Column<ITransportadora>[] = [
    {
      key: 'acoes' as keyof ITransportadora,
      label: t("tela_transportadora.page.tabela.acoes"),
      align: "center",
      render: (_, row) => (
        <Box sx={{ display: "flex", gap: 0.5, justifyContent: "center" }}>
          <IconButton
            onClick={() => handleEditTransportadora(row)}
            aria-label="editar"
            color="primary"
            size="small"
          >
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton
            onClick={() => handleDeleteTransportadora(row.idcTransportadora)}
            aria-label="deletar"
            color="error"
            size="small"
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Box>
      ),
    },
    { key: 'codigoProprietario', label: t("tela_transportadora.page.tabela.codigo"), sortable: true },
    { key: 'nomeTransportadora', label: t("tela_transportadora.page.tabela.nome"), sortable: true },
    { key: 'numeroCelular1', label: t("tela_transportadora.page.tabela.telefone_principal"), sortable: true },
    { key: 'numeroCelular2', label: t("tela_transportadora.page.tabela.telefone_secundario"), sortable: true },
    { key: 'email', label: t("tela_transportadora.page.tabela.email"), sortable: true },
    { key: 'codigoIdtProprietario', label: t("tela_transportadora.page.tabela.codigo_idt"), sortable: true },
    { key: 'observacao', label: t("tela_transportadora.page.tabela.observacao"), sortable: true },
    { key: 'dataCriacao', label: t("tela_transportadora.page.tabela.data_criacao"), sortable: true },
  ];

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
        <PageHeader title={t("tela_transportadora.page.titulo")} />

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
                  justifyContent: "flex-end",
                }}
              >
                <TextField
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder={t("tela_transportadora.page.buscar_transportadora")}
                  variant="outlined"
                  size="small"
                  sx={{
                    width: { xs: "100%", sm: "300px", md: "350px" },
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
                  onClick={handleAddTransportadora}
                  sx={{ textTransform: "none", whiteSpace: "nowrap", minWidth: { xs: "100%", sm: "auto" } }}
                >
                  {t("tela_transportadora.page.nova_transportadora")}
                </Button>
                <Button
                  variant="outlined"
                  component="label"
                  startIcon={<FileUploadOutlined />}
                  sx={{ textTransform: "none", whiteSpace: "nowrap" }}
                >
                  Importar Excel
                  <input
                    type="file"
                    hidden
                    accept=".xlsx, .xls"
                    onChange={handleFileUpload}
                  />
                </Button>
                <Button
                  variant="outlined"
                  href="/modelo_transportadora.xlsx"
                  startIcon={<DownloadOutlined />}
                  sx={{ textTransform: "none", whiteSpace: "nowrap" }}
                >
                  Baixar modelo
                </Button>
              </Box>
            </Box>

            <Box sx={{ flex: 1, overflow: "hidden" }}>
              <CustomTable data={transportadorasFiltradas} columns={columns} maxHeight="100%" />

              {transportadorasFiltradas.length === 0 && searchText && (
                <Box sx={{ p: 4, textAlign: "center" }}>
                  <Typography variant="body1" color="text.secondary">
                    {t("tela_transportadora.page.nenhuma_transportadora", { search: searchText })}
                  </Typography>
                </Box>
              )}
            </Box>
          </StyledPaper>
        </Box>

        {/* Dialog */}
        <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
          <DialogTitle sx={{
            fontSize: "1.5rem", fontWeight: "bold", color: "#1976d2",
            textAlign: "center", backgroundColor: "#f5f5f5",
            borderBottom: "1px solid #ddd", paddingY: 2
          }}>
            {isEditing
              ? t("tela_transportadora.page.editar_transportadora")
              : t("tela_transportadora.page.cadastrar_transportadora")}
          </DialogTitle>
          <DialogContent>
            <Box component="form" display="flex" flexDirection="column" gap={2} mt={2}>
              <Box display="flex" flexWrap="wrap" gap={2}>
                <TextField
                  name="nomeTransportadora"
                  label={t("tela_transportadora.page.form.nome")}
                  value={currentTransportadora.nomeTransportadora}
                  onChange={handleInputChange}
                  sx={{ flex: { xs: "1 1 100%", sm: "1 1 300px" } }}
                  required
                />
                <TextField
                  name="codigoProprietario"
                  label={t("tela_transportadora.page.form.codigo")}
                  value={currentTransportadora.codigoProprietario}
                  onChange={handleInputChange}
                  sx={{ flex: { xs: "1 1 100%", sm: "1 1 200px" } }}
                  required
                />
              </Box>

              <Box display="flex" flexWrap="wrap" gap={2}>
                <TextField
                  name="numeroCelular1"
                  label={t("tela_transportadora.page.form.telefone_principal")}
                  value={currentTransportadora.numeroCelular1 || ""}
                  onChange={handleInputChange}
                  sx={{ flex: { xs: "1 1 100%", sm: "1 1 200px" } }}
                />
                <TextField
                  name="numeroCelular2"
                  label={t("tela_transportadora.page.form.telefone_secundario")}
                  value={currentTransportadora.numeroCelular2 || ""}
                  onChange={handleInputChange}
                  sx={{ flex: { xs: "1 1 100%", sm: "1 1 200px" } }}
                />
              </Box>

              <Box display="flex" flexWrap="wrap" gap={2}>
                <TextField
                  name="email"
                  label={t("tela_transportadora.page.form.email")}
                  type="email"
                  value={currentTransportadora.email || ""}
                  onChange={handleInputChange}
                  sx={{ flex: { xs: "1 1 100%", sm: "1 1 300px" } }}
                />
                <TextField
                  name="codigoIdtProprietario"
                  label={t("tela_transportadora.page.form.codigo_idt_proprietario")}
                  value={currentTransportadora.codigoIdtProprietario || ""}
                  onChange={handleInputChange}
                  sx={{ flex: { xs: "1 1 100%", sm: "1 1 200px" } }}
                />
              </Box>

              <TextField
                name="observacao"
                label={t("tela_transportadora.page.form.observacao")}
                value={currentTransportadora.observacao || ""}
                onChange={handleInputChange}
                fullWidth
              />

              <TextField
                name="mensagemWeb"
                label={t("tela_transportadora.page.form.mensagem_web")}
                value={currentTransportadora.mensagemWeb || ""}
                onChange={handleInputChange}
                multiline
                rows={3}
                fullWidth
              />
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: { xs: 2, sm: 3 }, gap: 1 }}>
            <Button onClick={() => setOpenDialog(false)} color="secondary">
              {t("tela_transportadora.page.form.cancelar")}
            </Button>
            <Button onClick={handleSubmit} color="primary" variant="contained">
              {isEditing
                ? t("tela_transportadora.page.form.atualizar")
                : t("tela_transportadora.page.form.salvar")}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
};

export default TransportadoraPage;
