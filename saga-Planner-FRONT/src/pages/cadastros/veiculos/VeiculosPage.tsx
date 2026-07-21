/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useEffect, useState } from "react";
import Navbar from "../../../components/Navbar/Navbar";
import {
  Box,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
  InputAdornment,
  TextField,
  useTheme,
} from "@mui/material";
import { Add, Search as SearchIcon } from "@mui/icons-material";
import api from "../../../services/api";
import {
  IModelo,
  ISituacao,
  ITipo,
  ITransportadora,
  IVeiculo,
} from "../../../interfaces/veiculo";
import { VeiculoForm } from "../../../components/VeiculoForm/VeiculoForm";
import { idEmpresa, MySwal } from "../../../services/globals";
import { PageHeader } from "../../../components/PageHeader";
import { LogoCarregamento } from "../../../components/LogoCarregamento/LogoCarregamento";
import { Column, CustomTable } from "../../../components/Table/GenericTable";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import StyledPaper from "../../../components/StyledPaper";
import { toast } from "react-toastify";
import { t } from "i18next";

const VeiculosPage: React.FC = () => {
  const theme = useTheme();
  const [searchText, setSearchText] = useState("");
  const [veiculos, setVeiculos] = useState<IVeiculo[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [currentVeiculo, setCurrentVeiculo] = useState<IVeiculo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [idTipoVeiculoSelecionado, setIdTipoVeiculoSelecionado] =
    useState<number>();
  const [tipo, setTipo] = useState<ITipo[]>([]);
  const [modelo, setModelo] = useState<IModelo[]>([]);
  const [situacao, setSituacao] = useState<ISituacao[]>([]);
  const [transportadoras, setTransportadoras] = useState<ITransportadora[]>([]);
  const [filtroTransportadora, setFiltroTransportadora] = useState<number | "">(
    "",
  );

  //#region Requisições
  const handleDeleteVeiculo = async (id: number | undefined) => {
    const result = await MySwal.fire({
      title: t("tela_veiculos.confirmar_exclusao_titulo"),
      text: t("tela_veiculos.confirmar_exclusao_texto"),
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: t("tela_veiculos.confirmar_exclusao_confirmar"),
      cancelButtonText: t("tela_veiculos.confirmar_exclusao_cancelar"),
    });

    if (!result.isConfirmed) return;

    try {
      const response = await api.delete("/veiculo/deletar-veiculo", {
        params: { id },
      });
      setVeiculos((prev) =>
        prev.filter((veiculo) => veiculo.idcVeiculo !== id),
      );
      toast.success(response.data.message);
    } catch (error: any) {
      toast.error(error);
    }
  };

  const listarTransportadoras = async () => {
    const response = await api.get("/Veiculo/listar-transportadoras", {
      params: { idcEmpresa: idEmpresa },
    });
    setTransportadoras(response.data);
  };

  const handleSubmit = async (veiculoData: Omit<IVeiculo, "idcVeiculo">) => {
    try {
      if (currentVeiculo) {
        const response = await api.put(
          `/veiculo/${currentVeiculo.idcVeiculo}`,
          veiculoData,
        );
        setVeiculos((prev) =>
          prev.map((veiculo) =>
            veiculo.idcVeiculo === currentVeiculo.idcVeiculo
              ? response.data.veiculo
              : veiculo,
          ),
        );
        listarVeiculos();
        toast.success(response.data.message);
      } else {
        const response = await api.post(
          `/veiculo/cadastrarVeiculo?idEmpresa=${idEmpresa}`,
          veiculoData,
        );
        setVeiculos((prev) => [...prev, response.data.veiculo]);
        listarVeiculos();
        toast.success(response.data.message);
      }
      setOpenDialog(false);
    } catch (error: any) {
      if (error.response && error.response.data) {
        toast.error(error.response.data);
      } else {
        toast.error("Erro ao salvar veículo.");
      }
    }
  };

  const listarVeiculos = async (idcTransportadora?: number): Promise<void> => {
    setIsLoading(true);
    try {
      const response = await api.get<IVeiculo[]>("/Veiculo", {
        params: { idcTransportadora, idcEmpresa: idEmpresa },
      });
      console.log(response);
      setVeiculos(response.data);
      setError(null);
    } catch (err) {
      setError("Erro ao carregar veículos");
    } finally {
      setIsLoading(false);
    }
  };

  const listarDadosReferencia = async () => {
    try {
      const [tiposResponse, situacoesResponse] = await Promise.all([
        api.get<ITipo[]>("/Veiculo/listar-tipos"),
        api.get<ISituacao[]>("/Veiculo/listar-situacoes"),
      ]);
      setTipo(tiposResponse.data);
      setSituacao(situacoesResponse.data);
    } catch (err) {
      setError("Erro ao carregar dados de referência");
    }
  };

  const listarModelosVeiculo = async () => {
    const response = await api.get<IModelo[]>("/Veiculo/listar-modelos", {
      params: { idcTipoVeiculo: idTipoVeiculoSelecionado },
    });
    setModelo(response.data);
  };

  //#endregion

  //#region Funções

  const handleAddVeiculo = () => {
    setCurrentVeiculo(null);
    setOpenDialog(true);
  };

  const handleEditVeiculo = (veiculo: IVeiculo) => {
    console.log(veiculo);
    setCurrentVeiculo(veiculo);
    setOpenDialog(true);
  };

  //#endregion

  //#region UseEffects

  useEffect(() => {
    const fetchData = async () => {
      await Promise.all([
        listarVeiculos(),
        listarDadosReferencia(),
        listarTransportadoras(),
      ]);
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (idTipoVeiculoSelecionado) {
      listarModelosVeiculo();
    }
  }, [idTipoVeiculoSelecionado, listarModelosVeiculo]);

  useEffect(() => {
    listarVeiculos(
      filtroTransportadora !== "" ? filtroTransportadora : undefined,
    );
  }, [filtroTransportadora]);

  //#endregion

  // Filtro de busca local
  const veiculosFiltrados = veiculos.filter(
    (veiculo) =>
      veiculo.placaVeiculo.toLowerCase().includes(searchText.toLowerCase()) ||
      (veiculo.nomeTipoVeiculo || "")
        .toLowerCase()
        .includes(searchText.toLowerCase()) ||
      (veiculo.nomeModeloVeiculo || "")
        .toLowerCase()
        .includes(searchText.toLowerCase()) ||
      (veiculo.nomeTransportadora || "")
        .toLowerCase()
        .includes(searchText.toLowerCase()) ||
      (veiculo.cor || "").toLowerCase().includes(searchText.toLowerCase()),
  );

  const colunasVeiculo: Column<IVeiculo>[] = [
    {
      key: "acoes" as keyof IVeiculo,
      label: t("tela_veiculos.tabela.acoes"),
      align: "center",
      minWidth: 100,
      render: (_, row) => (
        <Box sx={{ display: "flex", gap: 0.5, justifyContent: "center" }}>
          <IconButton
            onClick={() => handleEditVeiculo(row)}
            aria-label="editar"
            color="primary"
            size="small"
          >
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton
            onClick={() => handleDeleteVeiculo(row.idcVeiculo)}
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
      key: "placaVeiculo",
      label: t("tela_veiculos.tabela.placa"),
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
      key: "siglaUF",
      label: t("tela_veiculos.tabela.estado"),
      sortable: true,
      minWidth: 60,
    },
    {
      key: "nomeTipoVeiculo",
      label: t("tela_veiculos.tabela.tipo_veiculo"),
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
      key: "nomeModeloVeiculo",
      label: t("tela_veiculos.tabela.modelo_veiculo"),
      sortable: true,
      minWidth: 130,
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
      key: "anoFabricacao",
      label: t("tela_veiculos.tabela.ano_fabricacao"),
      sortable: true,
      minWidth: 110,
      render: (value) => value || "-",
    },
    {
      key: "pesoTara",
      label: t("tela_veiculos.tabela.peso_tara"),
      sortable: true,
      minWidth: 120,
      render: (value) =>
        value ? `${Number(value).toLocaleString("pt-BR")} kg` : "-",
    },
    {
      key: "cor",
      label: t("tela_veiculos.tabela.cor"),
      sortable: true,
      minWidth: 80,
      render: (value) => value || "-",
    },
    {
      key: "nomeTransportadora",
      label: t("tela_veiculos.tabela.transportadora"),
      sortable: true,
      minWidth: 140,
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
      key: "nomeSituacaoVeiculo",
      label: t("tela_veiculos.tabela.situacao_veiculo"),
      sortable: true,
      minWidth: 120,
      render: (value) => (
        <Typography variant="body2" sx={{ fontSize: { xs: "0.75rem", sm: "0.875rem" } }}>
          {value || "-"}
        </Typography>
      ),
    },
  ];

  if (isLoading) {
    return <LogoCarregamento />;
  }

  if (error) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
      >
        <Alert severity="error">{error}</Alert>
      </Box>
    );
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
        <PageHeader title={t("tela_veiculos.titulo")} />

        <Box
          component="main"
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            pt: 2,
            pb: { xs: 1, sm: 2, md: 2 },
            px: {
              xs: theme.spacing(1),
              sm: theme.spacing(2),
              md: theme.spacing(2.5),
            },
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
                    <InputLabel>
                      {t("tela_veiculos.filtros.todas_transportadoras")}
                    </InputLabel>
                    <Select
                      value={filtroTransportadora}
                      onChange={(e) => {
                        const valor =
                          e.target.value === "" ? "" : Number(e.target.value);
                        setFiltroTransportadora(valor);
                      }}
                      label="Transportadora"
                    >
                      <MenuItem value="">
                        {t("tela_veiculos.filtros.todas_transportadoras")}
                      </MenuItem>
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
                    placeholder={t("tela_veiculos.buscar_veiculo")}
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
                    onClick={handleAddVeiculo}
                    sx={{
                      textTransform: "none",
                      whiteSpace: "nowrap",
                      minWidth: { xs: "100%", sm: "auto" },
                    }}
                  >
                    {t("tela_veiculos.novo_veiculo")}
                  </Button>
                </Box>
              </Box>
            </Box>

            <Box sx={{ flex: 1, overflow: "hidden" }}>
              <CustomTable
                data={veiculosFiltrados}
                columns={colunasVeiculo}
                maxHeight="100%"
              />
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
            {currentVeiculo
              ? t("tela_veiculos.editar_veiculo")
              : t("tela_veiculos.cadastrar_veiculo")}
          </DialogTitle>
          <DialogContent>
            <VeiculoForm
              veiculo={currentVeiculo}
              onSubmit={handleSubmit}
              onCancel={() => setOpenDialog(false)}
              tipos={tipo}
              modelos={modelo}
              situacoes={situacao}
              transportadoras={transportadoras}
              setIdTipoVeiculoSelecionado={setIdTipoVeiculoSelecionado}
            />
          </DialogContent>
        </Dialog>
      </Box>
    </Box>
  );
};

export default VeiculosPage;
