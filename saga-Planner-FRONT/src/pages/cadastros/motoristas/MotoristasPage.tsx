/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import * as XLSX from "xlsx";
import MotoristaModal, { IMotorista, initialMotoristaState } from "./MotoristasModal";
import Navbar from "../../../components/Navbar/Navbar";
import {
  Box,
  Button,
  TextField,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
  InputAdornment,
  useTheme,
} from "@mui/material";
import { Add, DownloadOutlined, FileUploadOutlined, Search as SearchIcon } from "@mui/icons-material";
import api from "../../../services/api";
import { toast } from "react-toastify";
import { idEmpresa, MySwal } from "../../../services/globals";
import { PageHeader } from "../../../components/PageHeader";
import { Column, CustomTable } from "../../../components/Table/GenericTable";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { LogoCarregamento } from "../../../components/LogoCarregamento/LogoCarregamento";
import { ITransportadora } from "../../../interfaces/veiculo";
import StyledPaper from "../../../components/StyledPaper";
import { t } from "i18next";

const MotoristasPage: React.FC = () => {
  const theme = useTheme();
  const [searchText, setSearchText] = useState("");
  const [motoristas, setMotoristas] = useState<IMotorista[]>([]);
  const [transportadoras, setTransportadoras] = useState<ITransportadora[]>([]);
  const [filtroTransportadora, setFiltroTransportadora] = useState<number | "">(
    ""
  );
  const [openDialog, setOpenDialog] = useState(false);
  const [currentMotorista, setCurrentMotorista] = useState<IMotorista>(
    initialMotoristaState
  );
  const [isEditing, setIsEditing] = useState(false);
  const [carregando, setCarregando] = useState(true);

  const listarDadosMotorista = async (
    idcTransportadora?: number
  ): Promise<void> => {
    try {
      setCarregando(true);

      const response = await api.get<IMotorista[]>("/motorista", {
        params: {
          idcTransportadora,
          idcEmpresa: idEmpresa,
        },
      });

      const motoristasFormatados = response.data.map((motorista) => {
        const validade = motorista.dataValidade;
        return {
          ...motorista,
          dataValidade:
            validade && validade !== "0001-01-01T00:00:00"
              ? new Date(validade).toLocaleDateString("pt-BR")
              : undefined,
        };
      });
      console.log(motoristasFormatados);
      setMotoristas(motoristasFormatados);
    } catch (error) {
      console.error("Erro ao carregar motoristas:", error);
    } finally {
      setCarregando(false);
    }
  };

  const listarTransportadoras = async () => {
    const response = await api.get<ITransportadora[]>(
      "/Veiculo/listar-transportadoras",
      {
        params: { idcEmpresa: idEmpresa },
      }
    );
    setTransportadoras(response.data);
  };

  const handleAddMotorista = () => {
    setCurrentMotorista(initialMotoristaState);
    setIsEditing(false);
    setOpenDialog(true);
  };

  const formatDateToInput = (dateStr?: string): string => {
    if (!dateStr) return "";
    const [day, month, year] = dateStr.split("/");
    return `${year}-${month}-${day}`;
  };
  
  
  const handleEditMotorista = (motorista: IMotorista) => {
    console.log(motorista);
    setCurrentMotorista({
      ...motorista,
      dataValidade: formatDateToInput(motorista.dataValidade), // Ajuste aqui
    });
    setIsEditing(true);
    setOpenDialog(true);
  };

  const handleDeleteMotorista = async (id: number | undefined) => {
    const result = await MySwal.fire({
      title: t("tela_motorista.confirmar_exclusao_titulo"),
      text: t("tela_motorista.confirmar_exclusao_texto"),
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: t("tela_motorista.confirmar_exclusao_confirmar"),
      cancelButtonText: t("tela_motorista.confirmar_exclusao_cancelar"),
    });
  
    if (!result.isConfirmed) return;
  
    try {
      const response = await api.delete(`/motorista/${id}`);
      setMotoristas((prev) =>
        prev.filter((motorista) => motorista.idcMotorista !== id)
      );
      toast.success(t(response.data.message));
    } catch (error: any) {
      toast.error(error);
    }
  };

  const handleSubmit = async (motoristaData: IMotorista) => {
    try {
      if (isEditing && motoristaData.idcMotorista) {
        const response = await api.put(
          `/motorista/${motoristaData.idcMotorista}`,
          motoristaData
        );
        setMotoristas((prev) =>
          prev.map((m) =>
            m.idcMotorista === motoristaData.idcMotorista
              ? motoristaData
              : m
          )
        );
        toast.success(t(response.data.message));
      } else {
        const response = await api.post("/motorista", motoristaData);
        setMotoristas((prev) => [...prev, response.data.motorista]);
        toast.success(t(response.data.message));
      }
      listarDadosMotorista();
      listarTransportadoras();
      setOpenDialog(false);
    } catch (error: any) {
      console.log(error)
      if (error.response && error.response.data) {
        toast.error(error.response.data.error);
      } else {
        toast.error("Erro inesperado");
      }
    }
  };

// Função para tratar upload de arquivo Excel
const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (!file) return;

  try {
    const reader = new FileReader();
    reader.onload = async (evt) => {
      const data = evt.target?.result;
      if (!data) return;

      // Lê o arquivo
      const workbook = XLSX.read(data, { type: "array" });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];

      // Converte para JSON
      const jsonData: any[] = XLSX.utils.sheet_to_json(worksheet, { defval: "" });

      // Mapeia para o formato esperado pelo backend
      const motoristasRequest = jsonData.map((row) => ({
        NomeMotorista: row["NomeMotorista"] || row["Nome"] || "",
        CPF: row["CPF"] || "",
        NumeroCelular1: row["Telefone1"] || "",
        NumeroCelular2: row["Telefone2"] || "",
        Email: row["Email"] || "",
        CarteiraHabilitacao: row["CNH"] || "",
        DescricaoCarteiraHabilitacao: row["CategoriaCNH"] || "",
        DataValidade: row["ValidadeCNH"] ? new Date(row["ValidadeCNH"]).toISOString() : null,
        Observacao: row["Observacao"] || "",
        CodigoTransportadora: row["CodigoTransportadora"] || "",
      }));

      // Envia para o backend
      const response = await api.post("/motorista/porCodigo", motoristasRequest);
      toast.success(response.data.message);

      // Atualiza a tabela
      listarDadosMotorista();
    };

    reader.readAsArrayBuffer(file);
  } catch (error: any) {
    console.error("Erro ao importar Excel:", error);
    toast.error("Erro ao importar arquivo. Verifique o formato.");
  }
};


  useEffect(() => {
    listarDadosMotorista();
    listarTransportadoras();
  }, []);

  useEffect(() => {
    listarDadosMotorista(
      filtroTransportadora !== "" ? filtroTransportadora : undefined
    );
  }, [filtroTransportadora]);

  const motoristasFiltrados = motoristas.filter((motorista) =>
    (motorista.nomeMotorista || "").toLowerCase().includes(searchText.toLowerCase()) ||
    (motorista.cpf || "").includes(searchText) ||
    (motorista.nomeTransportadora || "").toLowerCase().includes(searchText.toLowerCase()) ||
    (motorista.numeroCelular1 || "").includes(searchText) ||
    (motorista.email || "").toLowerCase().includes(searchText.toLowerCase())
  );
  

  const columns: Column<IMotorista>[] = [
    {
      key: "acoes" as keyof IMotorista,
      label: t("tela_motorista.tabela.acoes"),
      align: "center",
      minWidth: 100,
      render: (_, row) => (
        <Box sx={{ display: "flex", gap: 0.5, justifyContent: "center" }}>
          <IconButton
            onClick={() => handleEditMotorista(row)}
            aria-label="editar"
            color="primary"
            size="small"
          >
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton
            onClick={() => handleDeleteMotorista(row.idcMotorista)}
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
      key: "nomeMotorista", 
      label: t("tela_motorista.tabela.nome"), 
      sortable: true,
      minWidth: 150,
      render: (value) => (
        <Typography variant="body2" sx={{ fontSize: { xs: "0.75rem", sm: "0.875rem" } }}>
          {value}
        </Typography>
      ),
    },
    { 
      key: "cpf", 
      label: t("tela_motorista.tabela.cpf"), 
      sortable: true,
      minWidth: 120,
    },
    { 
      key: "nomeTransportadora", 
      label: t("tela_motorista.tabela.transportadora"), 
      sortable: true,
      minWidth: 140,
      render: (value) => (
        <Typography variant="body2" sx={{ fontSize: { xs: "0.75rem", sm: "0.875rem" } }}>
          {value || "-"}
        </Typography>
      ),
    },
    { 
      key: "numeroCelular1", 
      label: t("tela_motorista.tabela.telefone_principal"), 
      sortable: true,
      minWidth: 130,
    },
    { 
      key: "numeroCelular2", 
      label: t("tela_motorista.tabela.telefone_secundario"), 
      sortable: true,
      minWidth: 130,
      render: (value) => value || "-",
    },
    { 
      key: "email", 
      label: t("tela_motorista.tabela.email"), 
      sortable: true,
      minWidth: 160,
      render: (value) => value || "-",
    },
    { 
      key: "carteiraHabilitacao", 
      label: t("tela_motorista.tabela.cnh"), 
      sortable: true,
      minWidth: 100,
      render: (value) => value || "-",
    },
    { 
      key: "descricaoCarteiraHabilitacao", 
      label: t("tela_motorista.tabela.categoria_cnh"), 
      sortable: true,
      minWidth: 100,
      render: (value) => value || "-",
    },
    { 
      key: "dataValidade", 
      label: t("tela_motorista.tabela.validade_cnh"), 
      sortable: true,
      minWidth: 110,
      render: (value) => value || "-",
    },
    { 
      key: "observacao", 
      label: t("tela_motorista.tabela.observacao"), 
      sortable: true,
      minWidth: 120,
      render: (value) => value || "-",
    },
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
          height: "100vh",
          overflow: "hidden",
        }}
      >
        <PageHeader title={t("tela_motorista.titulo")} />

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
                paddingBottom: '10px',
                borderBottom: "1px solid #e0e0e0",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", lg: "row" },
                  gap: { xs: 1.5, sm: 2 },
                  alignItems: { xs: "stretch", lg: "center" },
                  justifyContent: "space-between",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: { xs: "column", sm: "row" },
                    gap: { xs: 1, sm: 1.5 },
                    alignItems: { xs: "stretch", sm: "center" },
                    flex: { lg: 1 },
                  }}
                >
                  <FormControl
                    size="small"
                    sx={{ minWidth: { xs: "100%", sm: 220 } }}
                  >
                    <InputLabel>Transportadora</InputLabel>
                    <Select
                      labelId="transportadora-label"
                      name="idcTransportadora"
                      value={filtroTransportadora}
                      onChange={(e) => {
                        const valor =
                          e.target.value === "" ? "" : Number(e.target.value);
                        setFiltroTransportadora(valor);
                      }}
                      label="Transportadora"
                    >
                      <MenuItem value="">Todas as transportadoras</MenuItem>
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
                </Box>

                <Box
                  sx={{
                    display: "flex",
                    flexDirection: { xs: "column", sm: "row" },
                    gap: { xs: 1, sm: 1.5 },
                    alignItems: "stretch",
                    minWidth: { sm: "auto" },
                  }}
                >
                  <TextField
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder={t("tela_motorista.buscar_motorista")}
                    variant="outlined"
                    size="small"
                    sx={{
                      width: { xs: "100%", sm: "250px", md: "280px" },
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
                    onClick={handleAddMotorista}
                    sx={{
                      textTransform: "none",
                      whiteSpace: "nowrap",
                      minWidth: { xs: "100%", sm: "auto" },
                    }}
                  >
                    {t("tela_motorista.novo_motorista")}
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
                  href="/modelo_motoristas.xlsx"
                  startIcon={<DownloadOutlined />}
                  sx={{ textTransform: "none", whiteSpace: "nowrap" }}
                >
                  Baixar modelo
                </Button>
                </Box>
              </Box>
            </Box>

            <Box sx={{ flex: 1, overflow: "hidden" }}>
              <CustomTable
                data={motoristasFiltrados}
                columns={columns}
                maxHeight="100%"
              />
            </Box>
          </StyledPaper>

          <MotoristaModal
            open={openDialog}
            onClose={() => setOpenDialog(false)}
            motorista={currentMotorista}
            isEditing={isEditing}
            transportadoras={transportadoras}
            onSubmit={handleSubmit}
          />
        </Box>
      </Box>
    </Box>
  );
};

export default MotoristasPage;
