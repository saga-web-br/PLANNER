/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState, useCallback, useMemo } from "react";
import Navbar from "../../../components/Navbar/Navbar";
import {
  Box,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Chip,
  Typography,
  InputAdornment,
  useTheme,
  Checkbox,
  FormControlLabel,
} from "@mui/material";
import { Add, Clear, Search as SearchIcon } from "@mui/icons-material";
import api from "../../../services/api";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { Ordem, LocalDTO } from "../../../interfaces/agendamento";
import { ITransportadora } from "../../../interfaces/veiculo";
import { OrdemModal } from "./OrdemModal";
import {
  idEmpresa,
  idTipoUsuario,
  idTransportadora,
  idUsuario,
} from "../../../services/globals";
import { PageHeader } from "../../../components/PageHeader";
import { Column, CustomTable } from "../../../components/Table/GenericTable";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { LogoCarregamento } from "../../../components/LogoCarregamento/LogoCarregamento";
import StyledPaper from "../../../components/StyledPaper";
import { AxiosError } from "axios";
import { IRota } from "../../../interfaces/rota";

interface IFluxoOperacao {
  idcFluxoOperacao: number;
  nomeFluxoOperacao: string;
}

enum StatusOrdem {
  Pendente = 1,
  Agendada = 2,
  EmExecucao = 3,
  Finalizado = 4,
}

const getStatusInfo = (status: number | undefined) => {
  switch (status) {
    case StatusOrdem.Pendente:
      return { label: "Pendente", color: "warning" as const };
    case StatusOrdem.Agendada:
      return { label: "Agendada", color: "success" as const };
    case StatusOrdem.EmExecucao:
      return { label: "Em Execução", color: "info" as const };
    case StatusOrdem.Finalizado:
      return { label: "Finalizado", color: "default" as const };
    default:
      return { label: "Desconhecido", color: "default" as const };
  }
};

const OrdensPage: React.FC = () => {
  const theme = useTheme();
  const MySwal = withReactContent(Swal);

  const siteID = useMemo(
    () => Number(localStorage.getItem("SITE_ID") || 0),
    [],
  );

  const initialOrdemState = useMemo<Ordem>(
    () => ({
      idcSite: siteID,
      idcLoteWMS: 1,
      numero: "",
      data: new Date().toISOString().split("T")[0],
      idcTransportadora:
        idTipoUsuario === 2 ? (idTransportadora as unknown as number) : 0,
      peso: 0,
      numeroVolume: 0,
      quantidadeSKU: 0,
      valor: 0,
      tipoOperacao: 1,
      observacao: "",
      numeroAgrupamento: "",
      status: StatusOrdem.Pendente,
    }),
    [siteID],
  );

  const [searchText, setSearchText] = useState("");
  const [ordens, setOrdens] = useState<Ordem[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [currentOrdem, setCurrentOrdem] = useState<Ordem>(initialOrdemState);
  const [isEditing, setIsEditing] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [isSearchMode, setIsSearchMode] = useState(false);
  const [searchResults, setSearchResults] = useState<Ordem[]>([]);
  const [buscandoOrdem, setBuscandoOrdem] = useState(false);
  const [termoPesquisado, setTermoPesquisado] = useState("");
  const [page, setPage] = useState(0);
  const [orderBy, setOrderBy] = useState<string>("data");
  const [orderAsc, setOrderAsc] = useState<boolean>(false);
  const rowsPerPage = 15;
  const [totalCount, setTotalCount] = useState(0);
  const [transportadoras, setTransportadoras] = useState<ITransportadora[]>([]);
  const [locais, setLocais] = useState<LocalDTO[]>([]);
  const [fluxosOperacao, setFluxosOperacao] = useState<IFluxoOperacao[]>([]);
  const [rotas, setRotas] = useState<IRota[]>([]);
  const [loadingRotas, setLoadingRotas] = useState(false);
  const [filtroTransportadora, setFiltroTransportadora] = useState<
    number | null
  >(idTipoUsuario === 2 ? (idTransportadora as unknown as number) : null);
  const [filtroStatus, setFiltroStatus] = useState<number | "">("");
  const [filtroAtrasadas, setFiltroAtrasadas] = useState<boolean>(false);

  const [valorInputDataInicio, setValorInputDataInicio] = useState<string>("");
  const [valorInputDataFim, setValorInputDataFim] = useState<string>("");
  const [debouncedDataInicio, setDebouncedDataInicio] = useState<string>("");
  const [debouncedDataFim, setDebouncedDataFim] = useState<string>("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedDataInicio(valorInputDataInicio);
    }, 500);
    return () => clearTimeout(timer);
  }, [valorInputDataInicio]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedDataFim(valorInputDataFim);
    }, 500);
    return () => clearTimeout(timer);
  }, [valorInputDataFim]);

  const carregarRotas = useCallback(async (idcTransportadora: number) => {
    if (!idcTransportadora) {
      setRotas([]);
      return;
    }

    setLoadingRotas(true);
    try {
      const response = await api.get<IRota[]>(
        `/Rota/porTransportadora?idcTransportadora=${idcTransportadora}`,
      );
      setRotas(response.data);
    } catch (error) {
      console.error("Erro ao carregar rotas:", error);
      setRotas([]);
      toast.error("Erro ao carregar rotas");
    } finally {
      setLoadingRotas(false);
    }
  }, []);

  const listarDadosOrdem = useCallback(async (): Promise<void> => {
    if (!siteID) {
      setCarregando(false);
      return;
    }
    setCarregando(true);
    try {
      const transportadoraFiltradaId =
        idTipoUsuario === 2 ? idTransportadora : filtroTransportadora;
      const paginaAtual = page + 1;

      const params: any = {
        idcSite: siteID,
        pagina: paginaAtual,
        quantidade: rowsPerPage,
        orderBy: orderBy,
        ascendente: orderAsc,
      };

      if (transportadoraFiltradaId)
        params.idcTransportadora = transportadoraFiltradaId;
      if (filtroStatus !== "") params.statusCode = filtroStatus;
      if (debouncedDataInicio) params.dataInicio = debouncedDataInicio;
      if (debouncedDataFim) params.dataFim = debouncedDataFim;
      if (filtroAtrasadas) params.somenteAtrasadas = filtroAtrasadas;

      const response = await api.get<Ordem[]>("/Ordem", { params });

      const ordensFormatadas = response.data.map((ordem) => ({
        ...ordem,
        data: ordem.data
          ? new Date(ordem.data).toLocaleDateString("pt-BR", {
              timeZone: "UTC",
            })
          : "",
        tipoOperacaoNome: ordem.tipoOperacao === 1 ? "Carga" : "Descarga",
      }));

      setOrdens(ordensFormatadas);

      if (response.headers["x-total-count"]) {
        setTotalCount(parseInt(response.headers["x-total-count"], 10));
      } else {
        const isFullPage = ordensFormatadas.length === rowsPerPage;
        setTotalCount(
          isFullPage
            ? (page + 1) * rowsPerPage + 1
            : page * rowsPerPage + ordensFormatadas.length,
        );
      }
    } catch (error) {
      console.error("Erro ao carregar ordens:", error);
      toast.error("Erro ao carregar ordens");
    } finally {
      setCarregando(false);
    }
  }, [
    siteID,
    page,
    filtroTransportadora,
    filtroStatus,
    orderBy,
    orderAsc,
    debouncedDataInicio,
    debouncedDataFim,
    filtroAtrasadas,
  ]);

  const buscarOrdemPorNumero = useCallback(
    async (numero: string) => {
      if (!numero.trim()) {
        toast.error("Digite um número para buscar");
        return;
      }

      setBuscandoOrdem(true);
      setTermoPesquisado(numero.trim());

      try {
        const response = await api.get<Ordem[]>(`/Ordem/`, {
          params: {
            idcSite: siteID,
            numero: numero.trim(),
          },
        });
        if (response.status !== 200) {
          throw new Error("Erro ao buscar ordem");
        }

        if (
          idTipoUsuario === 2 &&
          response.data[0].idcTransportadora !==
            (idTransportadora as unknown as number)
        ) {
          toast.error(
            "Ordem não encontrada ou não pertence à sua transportadora",
          );
          setSearchResults([]);
          setIsSearchMode(true);
          return;
        }

        const ordemFormatada = {
          ...response.data[0],
          data: response.data[0].data
            ? new Date(response.data[0].data).toLocaleDateString("pt-BR", {
                timeZone: "UTC",
              })
            : "",
          tipoOperacaoNome:
            response.data[0].tipoOperacao === 1 ? "Carga" : "Descarga",
        };

        setSearchResults([ordemFormatada]);
        setIsSearchMode(true);
        toast.success("Ordem encontrada!");
      } catch (error: any) {
        console.error("Erro ao buscar ordem:", error);
        setSearchResults([]);
        setIsSearchMode(true);
        if (error.response && error.response.status === 404) {
          toast.error("Ordem não encontrada.");
        } else {
          toast.error("Erro ao buscar ordem.");
        }
      } finally {
        setBuscandoOrdem(false);
      }
    },
    [siteID],
  );

  const limparBusca = useCallback(() => {
    setSearchText("");
    setSearchResults([]);
    setIsSearchMode(false);
    setTermoPesquisado("");
    setPage(0);
  }, []);

  const handleChangePage = useCallback((_event: unknown, newPage: number) => {
    setPage(newPage);
  }, []);

  const handleSortRequest = useCallback(
    (property: string) => {
      const isAsc = orderBy === property && orderAsc;
      setOrderAsc(!isAsc);
      setOrderBy(property);
    },
    [orderBy, orderAsc],
  );

  const carregarDadosIniciais = useCallback(async () => {
    if (!siteID) return;
    try {
      const [transportadorasResponse, locaisResponse, fluxosResponse] =
        await Promise.all([
          api.get<ITransportadora[]>(
            `/Transportadora?idcEmpresa=${idEmpresa}`,
          ),
          api.get<LocalDTO[]>(`/Locais/listar-locais?idcSite=${siteID}`),
          api.get<IFluxoOperacao[]>(`/FluxoOperacao?idEmpresa=${idEmpresa}`),
        ]);

      setTransportadoras(transportadorasResponse.data);
      setLocais(locaisResponse.data);
      setFluxosOperacao(fluxosResponse.data);
    } catch (error) {
      console.error("Erro ao carregar dados iniciais:", error);
      toast.error("Erro ao carregar dados iniciais");
    }
  }, [siteID]);

  const handleAddOrdem = useCallback(() => {
    setCurrentOrdem(initialOrdemState);
    setIsEditing(false);
    if (initialOrdemState.idcTransportadora) {
      carregarRotas(initialOrdemState.idcTransportadora);
    } else {
      setRotas([]);
    }
    setOpenDialog(true);
  }, [initialOrdemState, carregarRotas]);

  const handleEditOrdem = useCallback(
    (ordem: Ordem) => {
      setCurrentOrdem({
        ...ordem,
        data: ordem.data
          ? new Date(ordem.data.split("/").reverse().join("-"))
              .toISOString()
              .split("T")[0]
          : "",
      });
      setIsEditing(true);
      if (ordem.idcTransportadora) {
        carregarRotas(ordem.idcTransportadora);
      } else {
        setRotas([]);
      }
      setOpenDialog(true);
    },
    [carregarRotas],
  );

  const handleDeleteOrdem = useCallback(
    async (id: number | undefined) => {
      if (!id) return;

      const result = await MySwal.fire({
        title: "Deseja realmente deletar esta ordem?",
        text: "Essa ação não poderá ser desfeita.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "Sim, deletar",
        cancelButtonText: "Cancelar",
      });

      if (!result.isConfirmed) return;

      try {
        await api.delete(`/Ordem/${id}`);
        toast.success("Ordem excluída com sucesso!");

        if (isSearchMode) {
          setSearchResults((prev) =>
            prev.filter((ordem) => ordem.idcOrdem !== id),
          );
        } else {
          listarDadosOrdem();
        }
      } catch (error) {
        console.error("Erro ao deletar ordem:", error);
        toast.error("Erro ao excluir ordem");
      }
    },
    [MySwal, isSearchMode, listarDadosOrdem],
  );

  const handleSaveOrdem = useCallback(
    async (ordem: Ordem): Promise<boolean> => {
      const ordemToSubmit = {
        ...ordem,
        data: new Date(ordem.data).toISOString(),
        IDCUsuarioCriacao: idUsuario,
      };

      let success = false;

      if (isEditing && ordem.idcOrdem) {
        try {
          await api.put(`/Ordem/${ordem.idcOrdem}`, ordemToSubmit);
          toast.success("Ordem editada com sucesso!");
          success = true;
        } catch (error) {
          const axiosError = error as AxiosError;

          if (axiosError.response) {
            if (axiosError.response.status === 409) {
              let errorMessage = "Erro de conflito ao editar ordem!";

              if (typeof axiosError.response.data === "string") {
                errorMessage = axiosError.response.data;
              } else if (
                axiosError.response.data &&
                typeof axiosError.response.data === "object"
              ) {
                errorMessage =
                  (axiosError.response.data as any)?.error ||
                  (axiosError.response.data as any)?.message ||
                  errorMessage;
              }

              toast.error(errorMessage);
            } else {
              let errorMessage = "Erro ao editar ordem!";

              if (
                axiosError.response.data &&
                typeof axiosError.response.data === "object"
              ) {
                errorMessage =
                  (axiosError.response.data as any)?.error ||
                  (axiosError.response.data as any)?.message ||
                  errorMessage;
              }

              toast.error(errorMessage);
            }
          } else {
            toast.error("Erro de conexão ao editar ordem!");
          }
        }
      } else {
        try {
          await api.post("/Ordem", ordemToSubmit);
          toast.success("Ordem cadastrada com sucesso!");
          success = true;
        } catch (error) {
          const axiosError = error as AxiosError;

          if (axiosError.response) {
            if (axiosError.response.status === 409) {
              let errorMessage = "Erro de conflito ao cadastrar ordem!";

              if (typeof axiosError.response.data === "string") {
                errorMessage = axiosError.response.data;
              } else if (
                axiosError.response.data &&
                typeof axiosError.response.data === "object"
              ) {
                errorMessage =
                  (axiosError.response.data as any)?.error ||
                  (axiosError.response.data as any)?.message ||
                  errorMessage;
              }

              toast.warn(errorMessage);
            } else {
              let errorMessage = "Erro ao cadastrar ordem!";

              if (
                axiosError.response.data &&
                typeof axiosError.response.data === "object"
              ) {
                errorMessage =
                  (axiosError.response.data as any)?.error ||
                  (axiosError.response.data as any)?.message ||
                  errorMessage;
              }

              toast.error(errorMessage);
            }
          } else {
            toast.error("Erro de conexão ao cadastrar ordem!");
          }
        }
      }

      if (success) {
        if (isSearchMode) {
          if (termoPesquisado.trim()) {
            buscarOrdemPorNumero(termoPesquisado);
          }
        } else {
          listarDadosOrdem();
        }
      }
      return success;
    },
    [
      isEditing,
      isSearchMode,
      termoPesquisado,
      buscarOrdemPorNumero,
      listarDadosOrdem,
    ],
  );

  useEffect(() => {
    if (!isSearchMode) {
      listarDadosOrdem();
    }
  }, [listarDadosOrdem, isSearchMode]);

  useEffect(() => {
    carregarDadosIniciais();
  }, [carregarDadosIniciais]);

  useEffect(() => {
    setPage(0);
  }, [
    filtroTransportadora,
    filtroStatus,
    debouncedDataInicio,
    debouncedDataFim,
    filtroAtrasadas,
  ]);

  const fluxosMap = useMemo(
    () =>
      new Map(
        fluxosOperacao.map((f) => [f.idcFluxoOperacao, f.nomeFluxoOperacao]),
      ),
    [fluxosOperacao],
  );

  const dadosParaExibir = useMemo(() => {
    const dadosBase = isSearchMode ? searchResults : ordens;
    return dadosBase.map((ordem) => ({
      ...ordem,
      nomeFluxoOperacao: ordem.idcFluxoOperacao
        ? fluxosMap.get(ordem.idcFluxoOperacao)
        : undefined,
    }));
  }, [isSearchMode, searchResults, ordens, fluxosMap]);

  const columns: Column<Ordem & { nomeFluxoOperacao?: string }>[] = useMemo(
    () => [
      {
        key: "acoes" as keyof Ordem,
        label: "Ações",
        align: "center",
        render: (_, row) => (
          <Box sx={{ display: "flex", gap: 0.5, justifyContent: "center" }}>
            <IconButton
              onClick={() => handleEditOrdem(row)}
              aria-label="editar"
              color="primary"
              size="small"
            >
              <EditIcon fontSize="small" />
            </IconButton>
            <IconButton
              onClick={() => handleDeleteOrdem(row.idcOrdem)}
              aria-label="deletar"
              color="error"
              size="small"
              disabled={!!row.idcAgendamento}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Box>
        ),
      },
      { key: "numero", label: "Número", sortable: true },
      { key: "data", label: "Data", sortable: true },
      {
        key: "tipoOperacao",
        label: "Tipo",
        sortable: true,
        render: (_value, row) => (
          <Chip
            label={row.tipoOperacaoNome}
            color={row.tipoOperacao === 1 ? "success" : "error"}
            size="small"
          />
        ),
      },
      {
        key: "status",
        label: "Status",
        sortable: false,
        render: (value) => {
          const statusInfo = getStatusInfo(value as number);
          return (
            <Chip
              label={statusInfo.label}
              color={statusInfo.color}
              size="small"
            />
          );
        },
      },
      {
        key: "nomeTransportadora",
        label: "Transportadora",
        sortable: false,
        minWidth: 140,
        align: "left",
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
        key: "peso",
        label: "Peso (kg)",
        sortable: true,
        render: (value) => `${Number(value).toLocaleString("pt-BR")} kg`,
      },
      { key: "numeroVolume", label: "Qtde. Volumes", sortable: true },
      { key: "quantidadeSKU", label: "Qtde. SKU", sortable: true },
      {
        key: "valor",
        label: "Valor",
        sortable: true,
        render: (value) =>
          value
            ? `R$ ${Number(value).toLocaleString("pt-BR", {
                minimumFractionDigits: 2,
              })}`
            : "-",
      },
      {
        key: "nomeFluxoOperacao",
        label: "Fluxo de Operação",
        sortable: false,
        align: "left",
        render: (value) => (
          <Typography
            variant="body2"
            sx={{
              fontSize: { xs: "0.75rem", sm: "0.875rem" },
            }}
          >
            {value || "-"}
          </Typography>
        ),
      },
      {
        key: "nomeRota",
        label: "Rota",
        sortable: false,
        align: "left",
        render: (value) => (
          <Typography
            variant="body2"
            sx={{
              fontSize: { xs: "0.75rem", sm: "0.875rem" },
              fontStyle: value ? "normal" : "italic",
              color: value ? "inherit" : "text.secondary",
            }}
          >
            {value || "Sem rota"}
          </Typography>
        ),
      },
    ],
    [handleEditOrdem, handleDeleteOrdem],
  );

  if (carregando && page === 0 && !isSearchMode) {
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
        <PageHeader title="Cadastro de Ordens" />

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
                  flexDirection: { xs: "column", md: "row" },
                  gap: { xs: 1.5, sm: 2 },
                  alignItems: { xs: "stretch", md: "center" },
                  justifyContent: "space-between",
                }}
              >
                {!isSearchMode && (
                  <Box
                    sx={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 1.5,
                      alignItems: "center",
                      flex: 1,
                    }}
                  >
                    {idTipoUsuario === 1 && (
                      <FormControl size="small" sx={{ minWidth: 160 }}>
                        <InputLabel>Transportadora</InputLabel>
                        <Select
                          value={filtroTransportadora || ""}
                          label="Transportadora"
                          onChange={(e) =>
                            setFiltroTransportadora(
                              (e.target.value as number) || null,
                            )
                          }
                        >
                          <MenuItem value="">Todas</MenuItem>
                          {transportadoras.map((transportadora) => (
                            <MenuItem
                              key={transportadora.idcTransportadora}
                              value={transportadora.idcTransportadora}
                            >
                              {transportadora.nomeTransportadora}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    )}

                    <FormControl size="small" sx={{ minWidth: 140 }}>
                      <InputLabel>Status</InputLabel>
                      <Select
                        value={filtroStatus}
                        label="Status"
                        onChange={(e) =>
                          setFiltroStatus(e.target.value as number | "")
                        }
                      >
                        <MenuItem value="">Todos</MenuItem>
                        <MenuItem value={StatusOrdem.Pendente}>
                          Pendente
                        </MenuItem>
                        <MenuItem value={StatusOrdem.Agendada}>
                          Agendada
                        </MenuItem>
                        <MenuItem value={StatusOrdem.EmExecucao}>
                          Em Execução
                        </MenuItem>
                        <MenuItem value={StatusOrdem.Finalizado}>
                          Finalizado
                        </MenuItem>
                      </Select>
                    </FormControl>

                    <TextField
                      label="Data Início"
                      type="date"
                      size="small"
                      value={valorInputDataInicio}
                      onChange={(e) => setValorInputDataInicio(e.target.value)}
                      InputLabelProps={{ shrink: true }}
                      sx={{ width: 150 }}
                    />

                    <TextField
                      label="Data Fim"
                      type="date"
                      size="small"
                      value={valorInputDataFim}
                      onChange={(e) => setValorInputDataFim(e.target.value)}
                      InputLabelProps={{ shrink: true }}
                      sx={{ width: 150 }}
                    />

                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={filtroAtrasadas}
                          onChange={(e) => setFiltroAtrasadas(e.target.checked)}
                          size="small"
                        />
                      }
                      label="Atrasadas"
                      sx={{ "& .MuiTypography-root": { fontSize: "0.875rem" } }}
                    />
                  </Box>
                )}

                {isSearchMode && (
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      flex: { md: 1 },
                      color: "primary.main",
                    }}
                  >
                    <Typography variant="body2" fontWeight="medium">
                      Resultado da busca por: "{termoPesquisado}"
                    </Typography>
                    <Button
                      size="small"
                      startIcon={<Clear />}
                      onClick={limparBusca}
                      sx={{ textTransform: "none" }}
                    >
                      Limpar busca
                    </Button>
                  </Box>
                )}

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
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        buscarOrdemPorNumero(searchText);
                      }
                    }}
                    placeholder="Buscar por número..."
                    variant="outlined"
                    size="small"
                    disabled={buscandoOrdem}
                    sx={{
                      width: { xs: "100%", sm: "220px" },
                      "& .MuiOutlinedInput-root": {
                        backgroundColor: "#fff",
                        borderRadius: "4px",
                      },
                    }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <IconButton
                            onClick={() => buscarOrdemPorNumero(searchText)}
                            disabled={buscandoOrdem}
                            size="small"
                            sx={{ p: 0.5 }}
                          >
                            <SearchIcon fontSize="small" />
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                  <Button
                    variant="contained"
                    startIcon={<Add />}
                    onClick={handleAddOrdem}
                    sx={{
                      textTransform: "none",
                      whiteSpace: "nowrap",
                      minWidth: { xs: "100%", sm: "auto" },
                    }}
                  >
                    Nova Ordem
                  </Button>
                </Box>
              </Box>
            </Box>

            <Box sx={{ flex: 1, overflow: "hidden" }}>
              <CustomTable
                data={dadosParaExibir}
                columns={columns}
                orderBy={orderBy}
                orderAsc={orderAsc}
                onSortRequest={handleSortRequest}
                externalPagination={
                  !isSearchMode
                    ? {
                        count: totalCount,
                        showTotalCount: false,
                        page: page,
                        rowsPerPage: rowsPerPage,
                        onPageChange: handleChangePage,
                        rowsPerPageOptions: [15],
                        disabled: carregando,
                      }
                    : undefined
                }
                maxHeight="100%"
              />

              {isSearchMode && searchResults.length === 0 && !buscandoOrdem && (
                <Box sx={{ p: 4, textAlign: "center" }}>
                  <Typography variant="body1" color="text.secondary">
                    Nenhuma ordem encontrada com o número "{termoPesquisado}"
                  </Typography>
                </Box>
              )}
            </Box>
          </StyledPaper>
        </Box>

        <OrdemModal
          open={openDialog}
          onClose={() => setOpenDialog(false)}
          ordem={currentOrdem}
          isEditing={isEditing}
          onSave={handleSaveOrdem}
          transportadoras={transportadoras}
          locais={locais}
          fluxosOperacao={fluxosOperacao}
          rotas={rotas}
          loadingRotas={loadingRotas}
          carregarRotas={carregarRotas}
        />
      </Box>
    </Box>
  );
};

export default OrdensPage;

