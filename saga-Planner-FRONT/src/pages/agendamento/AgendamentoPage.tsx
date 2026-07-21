/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect, useCallback, useMemo } from "react";
import Navbar from "../../components/Navbar/Navbar";
import StyledPaper from "../../components/StyledPaper";
import {
  Box,
  Checkbox,
  FormControl,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  FormControlLabel,
  IconButton,
  List,
  ListItem,
  RadioGroup,
  Radio,
  Alert,
  Autocomplete,
  InputAdornment,
} from "@mui/material";
import MotoristaModal, {
  IMotorista,
  initialMotoristaState,
} from "../cadastros/motoristas/MotoristasModal";
import { VeiculoForm } from "../../components/VeiculoForm/VeiculoForm";
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem,
  Table,
} from "reactstrap";
import {
  Add,
  ExpandMore,
  ExpandLess,
  Search as SearchIcon,
  Clear,
} from "@mui/icons-material";
import {
  CalendarioComGrafico,
  ModoConfig,
} from "../../components/AgendamentoCalendario/CalendarioGrafico";
import { format } from "date-fns";
import { AxiosError } from "axios";
import {
  idEmpresa,
  idTipoUsuario,
  idTransportadora,
  idUsuario,
} from "../../services/globals";
import api from "../../services/api";
import { toast } from "react-toastify";
import {
  Agendamento,
  AgendamentoResponseDTO,
  Ordem,
  FiltrosAgendamento,
  Motorista,
  LocalDTO,
} from "../../interfaces/agendamento";
import { IVeiculo as Veiculo } from "../../interfaces/veiculo";
import {
  ITransportadora,
  IModelo,
  ISituacao,
  ITipo,
} from "../../interfaces/veiculo";
import { ISite } from "../../interfaces/site";
import { PageHeader } from "../../components/PageHeader";
import { OrdemModal } from "../cadastros/ordens/OrdemModal";
import { IRota } from "../../interfaces/rota";

interface IFluxoOperacao {
  idcFluxoOperacao: number;
  nomeFluxoOperacao: string;
}

interface RotaOption {
  idcRota: number;
  nomeRota: string;
  quantidadeOrdens: number;
}

interface FluxoOption {
  idcFluxoOperacao: number;
  nomeFluxoOperacao: string;
  quantidadeOrdens: number;
}

const initialVeiculoState: Partial<Veiculo> = {
  placaVeiculo: "",
  idcTipoVeiculo: 0,
  idcModeloVeiculo: 0,
  anoFabricacao: new Date().getFullYear().toString(),
  anoModelo: new Date().getFullYear().toString(),
  cor: "",
  pesoTara: 0,
  idcTransportadora: 0,
  idcSituacaoVeiculo: 1,
  siglaUF: "",
  //idcProprietario: 0,
  codigoBrr: "",
  nomeTipoVeiculo: "",
  nomeModeloVeiculo: "",
  nomeTransportadora: "",
  nomeSituacaoVeiculo: "",
};

const AgendamentoPage: React.FC = () => {
  const siteID = useMemo(
    () => Number(localStorage.getItem("SITE_ID") || 0),
    [],
  );

  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(15);
  const [totalCount, setTotalCount] = useState(0);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [openAccordion, setOpenAccordion] = useState<string>("1");
  const [modalErro, setModalErro] = useState<string | null>(null);
  const [modalAgendamento, setModalAgendamento] = useState(false);
  const [dataHoraAgendamento, setDataHoraAgendamento] = useState<Date | null>(
    null,
  );
  const [observacao, setObservacao] = useState<string>("");
  const [modoVisualizacao, setModoVisualizacao] = useState<
    "carga" | "descarga"
  >("carga");

  const [motoristas, setMotoristas] = useState<Motorista[]>([]);

  const [selectedTransportadora, setSelectedTransportadora] =
    useState<ITransportadora | null>(null);
  const [selectedTipoVeiculo, setSelectedTipoVeiculo] = useState<ITipo | null>(
    null,
  );
  const [selectedMotorista, setSelectedMotorista] = useState<Motorista | null>(
    null,
  );

  const [currentMotorista, setCurrentMotorista] = useState<IMotorista>(
    initialMotoristaState,
  );

  const [openMotoristaDialog, setOpenMotoristaDialog] = useState(false);

  const [openVeiculoDialog, setOpenVeiculoDialog] = useState(false);
  const [modelos, setModelos] = useState<IModelo[]>([]);
  const [situacoes, setSituacoes] = useState<ISituacao[]>([]);
  const [idTipoVeiculoDialog, setIdTipoVeiculoDialog] = useState<number | null>(
    null,
  );

  const [openRotaDialog, setOpenRotaDialog] = useState(false);
  const [rotasDisponiveis, setRotasDisponiveis] = useState<RotaOption[]>([]);
  const [rotaSelecionada, setRotaSelecionada] = useState<number | null>(null);
  const [rotaConfirmada, setRotaConfirmada] = useState<RotaOption | null>(null);
  const [
    isSelecionandoRotaTransportadora,
    setIsSelecionandoRotaTransportadora,
  ] = useState(false);

  const [agendamentos, setAgendamentos] = useState<AgendamentoResponseDTO[]>(
    [],
  );
  const [agendamentosFiltrados, setAgendamentosFiltrados] = useState<
    AgendamentoResponseDTO[]
  >([]);

  const [ordens, setOrdens] = useState<Ordem[]>([]);
  const [ordensFiltradas, setOrdensFiltradas] = useState<Ordem[]>([]);
  const [siteInfo, setSiteInfo] = useState<ISite | null>(null);
  const [currentVeiculo, setCurrentVeiculo] =
    useState<Partial<Veiculo>>(initialVeiculoState);
  const [tiposVeiculo, setTiposVeiculo] = useState<ITipo[]>([]);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [veiculo, setVeiculo] = useState<Veiculo | null>(null);
  const [transportadoras, setTransportadoras] = useState<ITransportadora[]>([]);

  const [filtros, setFiltros] = useState<FiltrosAgendamento>({
    tipo: ["Carga"], // Inicia com o modo de visualização padrão
    transportadora: [],
    proprietario: [],
  });

  const [locais, setLocais] = useState<LocalDTO[]>([]);
  const [openOrdemDialog, setOpenOrdemDialog] = useState(false);
  const [currentOrdem, setCurrentOrdem] = useState<Ordem>({} as Ordem);

  const [rotas, setRotas] = useState<IRota[]>([]);
  const [loadingRotas, setLoadingRotas] = useState(false);
  const [fluxosOperacao, setFluxosOperacao] = useState<IFluxoOperacao[]>([]);
  const [openFluxoDialog, setOpenFluxoDialog] = useState(false);
  const [fluxosDisponiveis, setFluxosDisponiveis] = useState<FluxoOption[]>([]);
  const [fluxoSelecionado, setFluxoSelecionado] = useState<number | null>(null);
  const [fluxoConfirmado, setFluxoConfirmado] = useState<FluxoOption | null>(
    null,
  );
  const [
    isSelecionandoFluxoEmpresa,
    setIsSelecionandoFluxoEmpresa,
  ] = useState(false);

  const [totalPedidos, setTotalPedidos] = useState(0);
  const [totalVolumes, setTotalVolumes] = useState(0);
  const [totalPeso, setTotalPeso] = useState(0);
  const [totalValor, setTotalValor] = useState(0);
  const [totalizadoresMinimizados, setTotalizadoresMinimizados] =
    useState(false);

  const [searchText, setSearchText] = useState("");
  const [isSearchMode, setIsSearchMode] = useState(false);
  const [searchResults, setSearchResults] = useState<Ordem[]>([]);
  const [buscandoOrdem, setBuscandoOrdem] = useState(false);
  const [termoPesquisado, setTermoPesquisado] = useState("");

  const modosAgendamento: ModoConfig[] = [
    { key: "carga", label: "Cargas", cor: "#2e7d32" },
    { key: "descarga", label: "Descargas", cor: "#d32f2f" },
  ];

  const mapTipoOperacao = (tipoOperacao: number): string => {
    switch (tipoOperacao) {
      case 1:
        return "Carga";
      case 2:
        return "Descarga";
      default:
        console.warn("Tipo de operação desconhecido:", tipoOperacao);
        return "Carga";
    }
  };

  const mapTipoPedido = (idcTipoPedido: number): string => {
    switch (idcTipoPedido) {
      case 1:
        return "Carga";
      case 2:
        return "Descarga";
      default:
        console.warn("Tipo de pedido desconhecido:", idcTipoPedido);
        return "Carga";
    }
  };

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

  const handleAddOrdem = useCallback(() => {
    const newOrdemInitialState: Ordem = {
      idcSite: siteID,
      idcLoteWMS: 1,
      numero: "",
      data: new Date().toISOString().split("T")[0],
      idcTransportadora:
        idTipoUsuario === 2
          ? Number(idTransportadora)
          : selectedTransportadora?.idcTransportadora ?? 0,
      peso: 0,
      numeroVolume: 0,
      quantidadeSKU: 0,
      valor: 0,
      tipoOperacao: 1,
      observacao: "",
      numeroAgrupamento: "",
      status: 1,
    };
    setCurrentOrdem(newOrdemInitialState);
    if (newOrdemInitialState.idcTransportadora) {
      carregarRotas(newOrdemInitialState.idcTransportadora);
    } else {
      setRotas([]);
    }
    setOpenOrdemDialog(true);
  }, [siteID, selectedTransportadora, carregarRotas]);

  const getOrdens = useCallback(
    async (
      transportadoraId?: number,
      pageNum: number = 0,
    ): Promise<{ ordens: Ordem[]; total: number }> => {
      if (!transportadoraId) {
        console.log("getOrdens: Nenhuma transportadora selecionada");
        return { ordens: [], total: 0 };
      }

      try {
        const response = await api.get(`/Ordem/`, {
          params: {
            idcTransportadora: transportadoraId,
            StatusCode: 1,
            idcSite: siteID,
            pagina: pageNum + 1,
            quantidade: rowsPerPage,
          },
        });

        if (!Array.isArray(response.data)) {
          console.error("getOrdens: Resposta não é um array:", response.data);
          return { ordens: [], total: 0 };
        }

        const totalCount = response.headers["x-total-count"]
          ? parseInt(response.headers["x-total-count"])
          : response.data.length;

        return { ordens: response.data, total: totalCount };
      } catch (error) {
        console.error("Erro ao buscar ordens da transportadora:", error);
        toast.error("Erro ao carregar pedidos da transportadora");
        return { ordens: [], total: 0 };
      }
    },
    [rowsPerPage, siteID],
  );

  const recarregarDados = useCallback(
    async (transportadoraId?: number, pageNum: number = 0) => {
      const getAgendamento = async (
        transportadoraId?: number,
      ): Promise<AgendamentoResponseDTO[]> => {
        try {
          if (transportadoraId) {
            const response = await api.get(`/Agendamento`, {
              params: {
                idcTranspotadora: transportadoraId,
                idcSite: siteID,
              },
            });
            return response.data;
          } else {
            const response = await api.get(`/Agendamento?idcSite=${siteID}`);
            return response.data;
          }
        } catch (error) {
          console.error("Erro ao buscar agendamentos:", error);
          toast.error("Falha ao carregar agendamentos.");
          return [];
        }
      };

      try {
        const agendamentosData = await getAgendamento(transportadoraId);
        setAgendamentos(agendamentosData);

        const { ordens: ordensData, total } = await getOrdens(
          transportadoraId,
          pageNum,
        );
        setOrdens(ordensData);
        setTotalCount(total);
      } catch (error) {
        console.error("Erro ao recarregar dados:", error);
        toast.error("Erro ao carregar dados");
      }
    },
    [getOrdens, siteID],
  );

  const handleSaveOrdem = useCallback(
    async (ordem: Ordem): Promise<boolean> => {
      const ordemToSubmit = {
        ...ordem,
        data: new Date(ordem.data).toISOString(),
      };

      let success = false;
      try {
        await api.post("/Ordem", ordemToSubmit);
        toast.success("Ordem cadastrada com sucesso!");
        success = true;
      } catch (error) {
        const axiosError = error as AxiosError;
        if (axiosError.response) {
          if (axiosError.response.status === 409) {
            let errorMessage = "Já existe uma ordem com este número.";
            if (typeof axiosError.response.data === "string") {
              errorMessage = axiosError.response.data;
            }
            toast.warn(errorMessage);
          } else {
            toast.error("Erro ao cadastrar ordem.");
          }
        } else {
          toast.error("Erro de conexão ao cadastrar ordem.");
        }
        console.error("Erro ao salvar ordem:", error);
      }

      if (success) {
        if (selectedTransportadora) {
          recarregarDados(selectedTransportadora.idcTransportadora, page);
        }
      }
      return success;
    },
    [recarregarDados, page, selectedTransportadora],
  );

  const limparBusca = useCallback(() => {
    setSearchText("");
    setSearchResults([]);
    setIsSearchMode(false);
    setTermoPesquisado("");
  }, []);

  const buscarOrdemPorNumero = useCallback(
    async (numero: string) => {
      if (!numero.trim()) {
        toast.warn("Digite um número de ordem para buscar.");
        return;
      }

      setBuscandoOrdem(true);
      setTermoPesquisado(numero.trim());
      setSelectedRows([]);

      try {
        const response = await api.get<Ordem[]>(`/Ordem/`, {
          params: {
            idcSite: siteID,
            idcTransportadora: selectedTransportadora?.idcTransportadora,
            statusCode: 1, // pendentes
            numero: numero.trim(),
          },
        });
        if (response.data[0]) {
          setSearchResults([response.data[0] as Ordem]);
          toast.success("Ordem encontrada!");
        } else {
          setSearchResults([]);
          toast.error("Ordem não encontrada.");
        }
        setIsSearchMode(true);
      } catch (error) {
        console.error("Erro ao buscar ordem:", error);
        toast.error("Ordem não encontrada.");
        setSearchResults([]);
        setIsSearchMode(true);
      } finally {
        setBuscandoOrdem(false);
      }
    },
    [selectedTransportadora?.idcTransportadora, siteID],
  );

  const handleTransportadoraChange = (
    transportadora: ITransportadora | null,
  ) => {
    setSelectedTransportadora(transportadora);
    setSelectedTipoVeiculo(null);
    setVeiculo(null);
    setVeiculos([]);
    setSelectedRows([]);

    if (transportadora) {
      setFiltros((prev) => ({
        ...prev,
        transportadora: [transportadora.idcTransportadora],
      }));
    } else {
      setFiltros((prev) => ({
        ...prev,
        transportadora: [],
      }));
    }
  };

  const analisarRotas = (ordens: Ordem[], selectedRows: number[]) => {
    const ordemSelecionadas = ordens.filter((ordem) =>
      selectedRows.includes(ordem.idcOrdem || 0),
    );

    const rotasCount = ordemSelecionadas.reduce(
      (acc, ordem) => {
        const rotaId = ordem.idcRota || 0;
        const rotaNome = ordem.nomeRota || "Sem rota";

        if (!acc[rotaId]) {
          acc[rotaId] = {
            idcRota: rotaId,
            nomeRota: rotaNome,
            quantidadeOrdens: 0,
          };
        }
        acc[rotaId].quantidadeOrdens++;
        return acc;
      },
      {} as Record<number, RotaOption>,
    );

    const rotasUnicas = Object.values(rotasCount);

    return {
      rotasUnicas,
      temRotaDominante:
        rotasUnicas.length === 1 ||
        (rotasUnicas.length === 2 && rotasUnicas.some((r) => r.idcRota === 0)),
      rotaDominante:
        rotasUnicas.find((r) => r.idcRota !== 0 && r.quantidadeOrdens > 0) ||
        (rotasUnicas.length === 1 ? rotasUnicas[0] : null),
      temOrdensSemRota: rotasUnicas.some((r) => r.idcRota === 0),
      totalOrdens: ordemSelecionadas.length,
    };
  };

  const analisarFluxos = (ordens: Ordem[], selectedRows: number[]) => {
    const ordemSelecionadas = ordens.filter((ordem) =>
      selectedRows.includes(ordem.idcOrdem || 0),
    );

    const fluxosCount = ordemSelecionadas.reduce(
      (acc, ordem) => {
        const fluxoId = ordem.idcFluxoOperacao || 0;
        const fluxoNome =
          fluxosOperacao.find((f) => f.idcFluxoOperacao === fluxoId)
            ?.nomeFluxoOperacao || "Sem fluxo";

        if (!acc[fluxoId]) {
          acc[fluxoId] = {
            idcFluxoOperacao: fluxoId,
            nomeFluxoOperacao: fluxoNome,
            quantidadeOrdens: 0,
          };
        }
        acc[fluxoId].quantidadeOrdens++;
        return acc;
      },
      {} as Record<number, FluxoOption>,
    );

    const fluxosUnicos = Object.values(fluxosCount);

    return {
      fluxosUnicos,
      temFluxoDominante:
        fluxosUnicos.length === 1 ||
        (fluxosUnicos.length === 2 &&
          fluxosUnicos.some((f) => f.idcFluxoOperacao === 0)),
      fluxoDominante:
        fluxosUnicos.find(
          (f) => f.idcFluxoOperacao !== 0 && f.quantidadeOrdens > 0,
        ) || (fluxosUnicos.length === 1 ? fluxosUnicos[0] : null),
      temOrdensSemFluxo: fluxosUnicos.some((f) => f.idcFluxoOperacao === 0),
      totalOrdens: ordemSelecionadas.length,
    };
  };

  const buscarRotasTransportadora = async (): Promise<RotaOption[]> => {
    if (!selectedTransportadora) return [];

    try {
      const response = await api.get(
        `/Rota/porTransportadora?idcTransportadora=${selectedTransportadora.idcTransportadora}`,
      );

      if (!Array.isArray(response.data)) {
        throw new Error("Dados de rotas inválidos");
      }

      return response.data.map((rota: any) => ({
        idcRota: rota.idcRota,
        nomeRota: rota.nomeRota,
        quantidadeOrdens: 0,
      }));
    } catch (error) {
      console.error("Erro ao buscar rotas da transportadora:", error);
      toast.error("Erro ao carregar rotas da transportadora");
      return [];
    }
  };

  const handleAddMotorista = () => {
    setCurrentMotorista(initialMotoristaState);
    setOpenMotoristaDialog(true);
  };

  const handleAddVeiculo = () => {
    const novoVeiculo = {
      idcTipoVeiculo: selectedTipoVeiculo?.idcTipoVeiculo || 0,
      idcModeloVeiculo: 0,
      idcProprietario: 0,
      idcTransportadora: selectedTransportadora?.idcTransportadora || 0,
      idcSituacaoVeiculo: 1,
      placaVeiculo: "",
      codigoBrr: "",
      anoFabricacao: new Date().getFullYear().toString(),
      anoModelo: new Date().getFullYear().toString(),
      pesoTara: 0,
      siglaUF: "MG",
      cor: "",
      nomeTipoVeiculo: "",
      nomeModeloVeiculo: "",
      nomeTransportadora: "",
      nomeSituacaoVeiculo: "",
    };

    setCurrentVeiculo(novoVeiculo as Partial<Veiculo>);

    if (selectedTipoVeiculo) {
      setIdTipoVeiculoDialog(selectedTipoVeiculo.idcTipoVeiculo);
    }

    setOpenVeiculoDialog(true);
  };

  const handleSubmitVeiculo = async (
    veiculoData: Omit<Veiculo, "idcVeiculo">,
  ) => {
    if (!selectedTransportadora) {
      toast.error("Selecione uma transportadora antes de cadastrar o veículo");
      return;
    }

    try {
      const response = await api.post(
        `/Veiculo/cadastrarVeiculo?idEmpresa=${idEmpresa}`,
        veiculoData,
      );

      if (!response.data?.veiculo) {
        throw new Error("Resposta inválida do servidor");
      }
      toast.success("Veículo cadastrado com sucesso!");

      if (selectedTransportadora && selectedTipoVeiculo) {
        try {
          const veiculosResponse = await api.get(
            `/Veiculo/porTipo?idcTransportadora=${selectedTransportadora.idcTransportadora}&idcTipo=${selectedTipoVeiculo.idcTipoVeiculo}`,
          );
          setVeiculos(veiculosResponse.data);
        } catch (error) {
          console.error("Erro ao recarregar lista de veículos:", error);
          toast.error("Veículo criado, mas erro ao atualizar lista");
        }
      }

      setOpenVeiculoDialog(false);
    } catch (error) {
      console.error("erro ao salvar veículo:", error);

      let mensagem = "Erro ao cadastrar veículo.";
      console.log(error instanceof AxiosError && error.response);
      if (error instanceof AxiosError && error.response?.data) {
        mensagem = error.response.data;
      }

      toast.error(mensagem);
    }
  };

  const handleSubmitMotorista = async (motoristaData: IMotorista) => {
    try {
      await api.post("/motorista", motoristaData);
      toast.success("Motorista cadastrado com sucesso!");

      try {
        await recarregarMotoristas();
      } catch (error) {
        console.error("Erro ao recarregar motoristas:", error);
        toast.error("Motorista criado, mas erro ao atualizar lista");
      }
      setOpenMotoristaDialog(false);
    } catch (error) {
      console.error("erro ao salvar motorista:", error);
      toast.error("Erro ao cadastrar motorista!");
    }
  };

  const recarregarMotoristas = async () => {
    try {
      const response = await api.get(`/Motorista?idcEmpresa=${idEmpresa}`);
      if (!Array.isArray(response.data)) {
        throw new Error("Dados de motoristas inválidos");
      }
      setMotoristas(response.data);
    } catch (error) {
      console.error("erro ao carregar motoristas:", error);
      toast.error("Erro ao carregar lista de motoristas");
      setMotoristas([]);
    }
  };

  const carregarLocais = useCallback(async () => {
    if (!siteID) return;
    try {
      const response = await api.get<LocalDTO[]>(
        `/Locais/listar-locais?idcSite=${siteID}`,
      );
      setLocais(response.data);
    } catch (error) {
      console.error("Erro ao carregar locais:", error);
      toast.error("Não foi possível carregar a lista de locais.");
    }
  }, [siteID]);

  useEffect(() => {
    const carregarDadosIniciais = async () => {
      try {
        const [
          tiposResponse,
          situacoesResponse,
          transportadorasResponse,
          siteResponse,
          fluxosResponse,
        ] = await Promise.all([
          api.get<ITipo[]>("/Veiculo/listar-tipos"),
          api.get<ISituacao[]>("/Veiculo/listar-situacoes"),
          api.get<ITransportadora[]>(
            `/Transportadora/?idcEmpresa=${idEmpresa}`,
          ),
          api.get<ISite[]>(`/Site/buscar-por-id?idcSite=${siteID}`),
          api.get<IFluxoOperacao[]>(`/FluxoOperacao?idEmpresa=${idEmpresa}`),
        ]);

        setTiposVeiculo(tiposResponse.data);
        setSituacoes(situacoesResponse.data);
        setSiteInfo(siteResponse.data[0] as ISite);
        setTransportadoras(transportadorasResponse.data);
        setFluxosOperacao(fluxosResponse.data);

        if (idTipoUsuario === 2) {
          const transportadoraSelecionada = transportadorasResponse.data.find(
            (x) => x.idcTransportadora === parseInt(idTransportadora),
          );
          setSelectedTransportadora(transportadoraSelecionada || null);
        } else {
          const response = await api.get(`/Agendamento?idcSite=${siteID}`);
          setAgendamentos(response.data);
        }
      } catch (error) {
        toast.error("Erro ao carregar dados de referência.");
        console.error("erro ao carregar dados de referência:", error);
      }

      recarregarMotoristas();
      carregarLocais();
    };

    carregarDadosIniciais();
  }, [carregarLocais, siteID]);

  useEffect(() => {
    limparBusca();
    if (selectedTransportadora) {
      setPage(0);
      recarregarDados(selectedTransportadora.idcTransportadora, 0);
    } else {
      setOrdens([]);
      setSelectedRows([]);
      setTotalCount(0);
      setAgendamentos([]);
    }
  }, [selectedTransportadora, recarregarDados, limparBusca]);

  useEffect(() => {
    if (selectedTransportadora && page > 0) {
      recarregarDados(selectedTransportadora.idcTransportadora, page);
    }
  }, [page, selectedTransportadora, recarregarDados]);

  const handleChangePage = useCallback((_event: unknown, newPage: number) => {
    setPage(newPage);
  }, []);

  const handleChangeRowsPerPage = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setRowsPerPage(parseInt(event.target.value, 10));
      setPage(0);
    },
    [],
  );

  useEffect(() => {
    const listarModelosVeiculo = async () => {
      if (idTipoVeiculoDialog) {
        try {
          const response = await api.get<IModelo[]>(
            `/Veiculo/listar-modelos?idcTipoVeiculo=${idTipoVeiculoDialog}`,
          );
          setModelos(response.data);
        } catch (error) {
          console.error("erro ao listar modelos de veículo", error);
        }
      }
    };
    listarModelosVeiculo();
  }, [idTipoVeiculoDialog]);

  const toggle_accordion = (id: string) => {
    setOpenAccordion(openAccordion === id ? "" : id);
  };

  const iniciarAnaliseDeRotas = async () => {
    const analiseRotas = analisarRotas(ordens, selectedRows);

    if (
      analiseRotas.rotasUnicas.length === 1 &&
      analiseRotas.rotasUnicas[0].idcRota === 0
    ) {
      try {
        const rotasTransportadora = await buscarRotasTransportadora();

        if (rotasTransportadora.length === 0) {
          toast.error(
            "Não foi possível realizar o agendamento. Não há rotas disponíveis para esta transportadora.",
          );
          return;
        }

        setRotasDisponiveis(rotasTransportadora);
        setRotaSelecionada(rotasTransportadora[0]?.idcRota || null);
        setIsSelecionandoRotaTransportadora(true);
        setOpenRotaDialog(true);
        return;
      } catch {
        toast.error("Erro ao carregar rotas da transportadora");
        return;
      }
    }

    if (analiseRotas.temRotaDominante && analiseRotas.rotaDominante) {
      setRotaConfirmada(analiseRotas.rotaDominante);
      abrirModalConfirmacao();
      return;
    }

    if (analiseRotas.rotasUnicas.length > 1) {
      const rotasValidas = analiseRotas.rotasUnicas.filter(
        (r) => r.idcRota !== 0,
      );

      if (rotasValidas.length === 0) {
        const rotasTransportadora = await buscarRotasTransportadora();

        if (rotasTransportadora.length === 0) {
          toast.error(
            "Não foi possível realizar o agendamento. Não há rotas disponíveis para esta transportadora.",
          );
          return;
        }

        setRotasDisponiveis(rotasTransportadora);
        setRotaSelecionada(rotasTransportadora[0]?.idcRota || null);
        setIsSelecionandoRotaTransportadora(true);
        setOpenRotaDialog(true);
        return;
      }

      setRotasDisponiveis(rotasValidas);
      setRotaSelecionada(rotasValidas[0]?.idcRota || null);
      setIsSelecionandoRotaTransportadora(false);
      setOpenRotaDialog(true);
      return;
    }

    setRotaConfirmada(null);
    abrirModalConfirmacao();
  };

  const iniciarAnaliseDeFluxos = async () => {
    const analiseFluxos = analisarFluxos(ordens, selectedRows);

    if (
      analiseFluxos.temFluxoDominante &&
      analiseFluxos.fluxoDominante &&
      analiseFluxos.fluxoDominante.idcFluxoOperacao !== 0
    ) {
      setFluxoConfirmado(analiseFluxos.fluxoDominante);
      await iniciarAnaliseDeRotas();
      return;
    }

    if (analiseFluxos.temOrdensSemFluxo && analiseFluxos.fluxosUnicos.length === 1) {
      const fluxosDaEmpresa = fluxosOperacao.map((f) => ({
        idcFluxoOperacao: f.idcFluxoOperacao,
        nomeFluxoOperacao: f.nomeFluxoOperacao,
        quantidadeOrdens: 0,
      }));

      if (fluxosDaEmpresa.length === 0) {
        toast.error(
          "Não há fluxos de operação cadastrados para esta empresa.",
        );
        return;
      }

      setFluxosDisponiveis(fluxosDaEmpresa);
      setFluxoSelecionado(fluxosDaEmpresa[0]?.idcFluxoOperacao || null);
      setIsSelecionandoFluxoEmpresa(true);
      setOpenFluxoDialog(true);
      return;
    }

    if (analiseFluxos.fluxosUnicos.length > 1) {
      const fluxosValidos = analiseFluxos.fluxosUnicos.filter(
        (f) => f.idcFluxoOperacao !== 0,
      );

      setFluxosDisponiveis(fluxosValidos);
      setFluxoSelecionado(fluxosValidos[0]?.idcFluxoOperacao || null);
      setIsSelecionandoFluxoEmpresa(false);
      setOpenFluxoDialog(true);
      return;
    }

    const fluxosDaEmpresa = fluxosOperacao.map((f) => ({
      idcFluxoOperacao: f.idcFluxoOperacao,
      nomeFluxoOperacao: f.nomeFluxoOperacao,
      quantidadeOrdens: 0,
    }));
    if (fluxosDaEmpresa.length === 0) {
      toast.error("Não há fluxos de operação cadastrados para esta empresa.");
      return;
    }
    setFluxosDisponiveis(fluxosDaEmpresa);
    setFluxoSelecionado(fluxosDaEmpresa[0]?.idcFluxoOperacao || null);
    setIsSelecionandoFluxoEmpresa(true);
    setOpenFluxoDialog(true);
  };

  const abrirModalAgendamento = async () => {
    if (!veiculo || !selectedTransportadora) {
      toast.error("Selecione uma transportadora e um veículo para continuar.");
      return;
    }

    const ordensTipo = ordens.find(
      (ordem) => ordem.idcOrdem === selectedRows[0],
    )?.tipoOperacao;
    if (ordensTipo === undefined) {
      toast.error("Selecione pelo menos uma ordem.");
      return;
    }

    const ordemInvalida = ordens.find(
      (ordem) =>
        selectedRows.includes(ordem.idcOrdem || 0) &&
        ordem.tipoOperacao !== ordensTipo,
    );
    if (ordemInvalida) {
      toast.error("Um agendamento só pode ser feito com ordens do mesmo tipo.");
      setModalAgendamento(true);
      return;
    }

    await iniciarAnaliseDeFluxos();
  };

  const abrirModalConfirmacao = () => {
    if (!dataHoraAgendamento) {
      const dataHoraSelecionada = new Date(currentDate);
      dataHoraSelecionada.setHours(9, 0, 0, 0);
      setDataHoraAgendamento(dataHoraSelecionada);
    }
    setModalAgendamento(true);
  };

  const processarAgendamento = async () => {
    if (!dataHoraAgendamento) {
      setModalErro("Selecione uma data/hora para o agendamento.");
      return;
    }

    await criarAgendamento(rotaConfirmada?.idcRota);
  };

  const criarAgendamento = async (idcRota?: number) => {
    const ordensTipo = ordens.find(
      (ordem) => ordem.idcOrdem === selectedRows[0],
    )?.tipoOperacao;

    const agendamento: Agendamento = {
      idcAgendamento: 0,
      idcSite: siteID,
      codigoAgendamento: "AGD-" + new Date().getTime(),
      data: new Date(
        dataHoraAgendamento!.getTime() -
          dataHoraAgendamento!.getTimezoneOffset() * 60000,
      ).toISOString(),
      observacao: observacao,
      idcVeiculo: veiculo!.idcVeiculo,
      idcMotorista: selectedMotorista?.idcMotorista || undefined,
      idcTransportadora: selectedTransportadora?.idcTransportadora,
      situacaoAgendamento: 1,
      idcTipoPedido: ordensTipo!,
      idcOrdens: selectedRows,
      ...(idcRota && { idcRota }),
      IDCUsuarioCriacao: idUsuario,
      ...(fluxoConfirmado && { idcFluxoOperacao: fluxoConfirmado.idcFluxoOperacao }),
    };

    try {
      await api.post("/Agendamento", agendamento);
      setModalAgendamento(false);
      setModalErro(null);
      setSelectedRows([]);
      setDataHoraAgendamento(null);
      setRotaConfirmada(null);
      setFluxoConfirmado(null);
      await recarregarDados(
        selectedTransportadora?.idcTransportadora || undefined,
        page,
      );
      toast.success("Agendamento realizado com sucesso!");
    } catch (error) {
      console.log((error as AxiosError).response?.data as string);
      setModalErro(
        ((error as AxiosError).response?.data as { error?: string })?.error ||
          "Erro ao agendar.",
      );
      const errorMessage =
        ((error as AxiosError).response?.data as { error?: string }) ||
        "Erro ao agendar.";
      setModalErro(errorMessage.error || JSON.stringify(errorMessage));
    }
  };

  const handleConfirmarFluxo = () => {
    if (fluxoSelecionado) {
      const fluxoObj = fluxosDisponiveis.find(
        (f) => f.idcFluxoOperacao === fluxoSelecionado,
      );
      setFluxoConfirmado(fluxoObj || null);
      setOpenFluxoDialog(false);
      iniciarAnaliseDeRotas();
    }
  };

  const handleConfirmarRota = () => {
    if (rotaSelecionada) {
      const rotaSelecionadaObj = rotasDisponiveis.find(
        (r) => r.idcRota === rotaSelecionada,
      );
      setRotaConfirmada(rotaSelecionadaObj || null);
      setOpenRotaDialog(false);
      setRotaSelecionada(null);
      setRotasDisponiveis([]);
      setIsSelecionandoRotaTransportadora(false);
      abrirModalConfirmacao();
    }
  };

  const handleGraficoClick = async (data: any) => {
    if (data && data.activePayload && data.activePayload[0]) {
      const payload = data.activePayload[0].payload;

      if (payload.isAvailable === false) {
        toast.warn(
          `Este horário não está disponível. ${
            payload.isLunch ? "Horário de almoço." : "Fora do expediente."
          }`,
        );
        return;
      }

      const hora = payload.hora;
      const horaNum = parseInt(hora.split(":")[0], 10);
      const dataHoraSelecionada = new Date(currentDate);
      dataHoraSelecionada.setHours(horaNum, 0, 0, 0);
      setDataHoraAgendamento(dataHoraSelecionada);

      if (selectedRows.length > 0) {
        await abrirModalAgendamento();
      } else {
        toast.error("Selecione ao menos uma ordem para agendar");
      }
    }
  };

  const handleDayClick = (date: Date) => {
    setCurrentDate(date);
  };

  const handleChangeModo = (modo: string) => {
    if (modo === "carga" || modo === "descarga") {
      setModoVisualizacao(modo);

      const novoTipo = modo === "carga" ? ["Carga"] : ["Descarga"];
      setFiltros((prev) => ({
        ...prev,
        tipo: novoTipo,
      }));
    }
  };

  const handlePrevMonth = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() - 1);
    setCurrentDate(newDate);
  };

  const handleNextMonth = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + 1);
    setCurrentDate(newDate);
  };

  useEffect(() => {
    const itensSelecionados = ordens.filter((item) =>
      selectedRows.includes(item.idcOrdem || 0),
    );
    setTotalPedidos(itensSelecionados.length);
    setTotalVolumes(
      itensSelecionados.reduce((acc, item) => acc + item.numeroVolume, 0),
    );
    setTotalPeso(itensSelecionados.reduce((acc, item) => acc + item.peso, 0));
    setTotalValor(itensSelecionados.reduce((acc, item) => acc + item.valor, 0));
  }, [selectedRows, ordens]);

  useEffect(() => {
    const agendamentosFiltradosData = agendamentos.filter((agendamento) => {
      const tipoAgendamentoMapeado = mapTipoPedido(agendamento.idcTipoPedido);
      const tipoMatch =
        filtros.tipo.length > 0
          ? filtros.tipo.includes(tipoAgendamentoMapeado)
          : true;

      const transportadoraMatch =
        idTipoUsuario === 2
          ? agendamento.idcTransportadora ===
            selectedTransportadora?.idcTransportadora
          : filtros.transportadora.length > 0
          ? filtros.transportadora.includes(
              agendamento.idcTransportadora || 0,
            )
          : true;

      return tipoMatch && transportadoraMatch;
    });

    const ordensBase = [...ordens];

    const ordensFiltradasResult = ordensBase.filter((ordem) => {
      const tipoOrdemMapeado = mapTipoOperacao(ordem.tipoOperacao);
      const tipoMatch =
        filtros.tipo.length > 0
          ? filtros.tipo.includes(tipoOrdemMapeado)
          : true;

      return tipoMatch;
    });

    setAgendamentosFiltrados(agendamentosFiltradosData);
    setOrdensFiltradas(ordensFiltradasResult);
  }, [agendamentos, ordens, filtros, selectedTransportadora]);

  const dadosParaExibir = isSearchMode ? searchResults : ordensFiltradas;

  const fluxosMap = useMemo(
    () =>
      new Map(
        fluxosOperacao.map((f) => [f.idcFluxoOperacao, f.nomeFluxoOperacao]),
      ),
    [fluxosOperacao],
  );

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
        <PageHeader title="Cadastro de Agendamentos" />

        <Box
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: { xs: "column", lg: "row" },
            gap: { xs: 1, sm: 2 },
            p: { xs: 1, sm: 2 },
            pt: { xs: 0.5, sm: 1 },
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              width: {
                xs: "100%",
                lg: "68%",
                xl: "70%",
              },
              display: "flex",
              flexDirection: "column",
              backgroundColor: "#fff",
              borderRadius: 2,
              boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.1)",
              overflow: "hidden",
            }}
          >
            <Box sx={{ flex: 1, overflow: "auto", p: { xs: 1, sm: 2 } }}>
              <Accordion open={openAccordion} toggle={toggle_accordion}>
                <AccordionItem>
                  <AccordionHeader targetId="1">
                    <Box
                      sx={{
                        display: "flex",
                        width: "100%",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <span>Transportadora</span>
                      <Typography
                        sx={{
                          fontSize: "0.85rem",
                          color: "#666",
                          fontWeight: "normal",
                          ml: "auto",
                          pr: 2,
                          display: { xs: "none", sm: "block" },
                        }}
                      >
                        {idTipoUsuario !== 1
                          ? `Transportadora: ${
                              transportadoras.find(
                                (t) =>
                                  t.idcTransportadora ===
                                  selectedTransportadora?.idcTransportadora,
                              )?.nomeTransportadora
                            }`
                          : selectedTransportadora
                          ? `Selecionada: ${
                              transportadoras.find(
                                (t) =>
                                  t.idcTransportadora ===
                                  selectedTransportadora.idcTransportadora,
                              )?.nomeTransportadora
                            }`
                          : "Nenhuma selecionada"}
                      </Typography>
                    </Box>
                  </AccordionHeader>
                  <AccordionBody accordionId="1">
                    <Box sx={{ p: 1 }}>
                      {idTipoUsuario === 1 ? (
                        <FormControl fullWidth size="small">
                          <Autocomplete
                            fullWidth
                            size="small"
                            options={transportadoras}
                            getOptionLabel={(option) =>
                              option.nomeTransportadora
                            }
                            value={selectedTransportadora}
                            onChange={(_, newValue) => {
                              handleTransportadoraChange(newValue);
                            }}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                label="Selecione uma Transportadora"
                              />
                            )}
                            isOptionEqualToValue={(option, value) =>
                              option.idcTransportadora ===
                              value.idcTransportadora
                            }
                          />
                        </FormControl>
                      ) : (
                        <TextField
                          label="Transportadora"
                          value={
                            transportadoras.find(
                              (x) =>
                                x.idcTransportadora ===
                                selectedTransportadora?.idcTransportadora,
                            )?.nomeTransportadora || ""
                          }
                          fullWidth
                          disabled
                          size="small"
                        />
                      )}

                      {!selectedTransportadora && idTipoUsuario === 1 && (
                        <Alert severity="info" sx={{ mt: 2 }}>
                          Selecione uma transportadora para visualizar os
                          pedidos pendentes.
                        </Alert>
                      )}
                    </Box>
                  </AccordionBody>
                </AccordionItem>

                <AccordionItem>
                  <AccordionHeader targetId="2">
                    <Box
                      sx={{
                        display: "flex",
                        width: "100%",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <span>Veículos</span>
                      <Typography
                        sx={{
                          fontSize: "0.85rem",
                          color: "#666",
                          fontWeight: "normal",
                          ml: "auto",
                          pr: 2,
                          display: { xs: "none", sm: "block" },
                        }}
                      >
                        {veiculo
                          ? `Selecionado: ${veiculo.placaVeiculo}`
                          : "Nenhum selecionado"}
                      </Typography>
                    </Box>
                  </AccordionHeader>
                  <AccordionBody accordionId="2">
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        p: 1,
                        gap: 2,
                      }}
                    >
                      <Box
                        sx={{ display: "flex", gap: 1, alignItems: "center" }}
                      >
                        <FormControl fullWidth size="small">
                          <Autocomplete
                            fullWidth
                            size="small"
                            options={tiposVeiculo}
                            getOptionLabel={(option) => option.nomeTipoVeiculo}
                            value={selectedTipoVeiculo}
                            disabled={!selectedTransportadora}
                            onChange={(_, newValue) => {
                              setSelectedTipoVeiculo(newValue);
                              setVeiculo(null);
                              if (newValue && selectedTransportadora) {
                                const getModelos = async () => {
                                  const response = await api.get(
                                    `/Veiculo/porTipo?idcTransportadora=${selectedTransportadora.idcTransportadora}&idcTipo=${newValue.idcTipoVeiculo}`,
                                  );
                                  setVeiculos(response.data);
                                };
                                getModelos();
                              }
                            }}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                label="Selecione um Tipo de Veículo"
                              />
                            )}
                            isOptionEqualToValue={(option, value) =>
                              option.idcTipoVeiculo === value.idcTipoVeiculo
                            }
                          />
                        </FormControl>
                        <IconButton
                          color="primary"
                          onClick={handleAddVeiculo}
                          size="small"
                          disabled={!selectedTipoVeiculo}
                          sx={{
                            bgcolor: "primary.main",
                            color: "white",
                            "&:hover": { bgcolor: "primary.dark" },
                            minWidth: "40px",
                            height: "40px",
                          }}
                        >
                          <Add fontSize="small" />
                        </IconButton>
                      </Box>

                      <FormControl fullWidth size="small">
                        <Autocomplete
                          fullWidth
                          size="small"
                          options={veiculos}
                          getOptionLabel={(option) =>
                            `${option.placaVeiculo} - ${option.nomeModeloVeiculo} (${option.pesoMax} kg)`
                          }
                          value={veiculo}
                          disabled={veiculos.length === 0}
                          onChange={(_, newValue) => {
                            setVeiculo(newValue);
                          }}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              label="Selecione um Veículo"
                            />
                          )}
                          isOptionEqualToValue={(option, value) =>
                            option.idcVeiculo === value.idcVeiculo
                          }
                        />
                      </FormControl>

                      {veiculo && (
                        <Box
                          sx={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 1,
                            mt: 1,
                            p: 2,
                            border: "1px solid #e0e0e0",
                            borderRadius: "4px",
                          }}
                        >
                          <Typography
                            variant="subtitle2"
                            sx={{ fontWeight: "bold" }}
                          >
                            Detalhes do Veículo:
                          </Typography>
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                            }}
                          >
                            <Typography variant="body2">Placa:</Typography>
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: "medium" }}
                            >
                              {veiculo.placaVeiculo}
                            </Typography>
                          </Box>
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                            }}
                          >
                            <Typography variant="body2">Modelo:</Typography>
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: "medium" }}
                            >
                              {veiculo.nomeModeloVeiculo}
                            </Typography>
                          </Box>
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                            }}
                          >
                            <Typography variant="body2">Ano:</Typography>
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: "medium" }}
                            >
                              {veiculo.anoFabricacao}
                            </Typography>
                          </Box>

                          <Typography
                            variant="subtitle2"
                            sx={{ fontWeight: "bold" }}
                          >
                            Capacidades:
                          </Typography>
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                            }}
                          >
                            <Typography variant="body2">Peso:</Typography>
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: "medium" }}
                            >
                              {veiculo.pesoMax}kg
                            </Typography>
                          </Box>

                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                            }}
                          >
                            <Typography variant="body2">Pedidos:</Typography>
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: "medium" }}
                            >
                              {veiculo.ordemMax} Pedidos
                            </Typography>
                          </Box>

                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                            }}
                          >
                            <Typography variant="body2">
                              Qtde. Volumes:
                            </Typography>
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: "medium" }}
                            >
                              {veiculo.volumeMax}
                            </Typography>
                          </Box>

                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                            }}
                          >
                            <Typography variant="body2">Valor:</Typography>
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: "medium" }}
                            >
                              R$ {veiculo.valorMax}
                            </Typography>
                          </Box>
                        </Box>
                      )}
                    </Box>
                  </AccordionBody>
                </AccordionItem>

                <AccordionItem>
                  <AccordionHeader targetId="3">
                    <Box
                      sx={{
                        display: "flex",
                        width: "100%",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <span>Motorista</span>
                      {selectedMotorista && (
                        <Typography
                          sx={{
                            fontSize: "0.85rem",
                            color: "#666",
                            fontWeight: "normal",
                            ml: "auto",
                            pr: 2,
                            display: { xs: "none", sm: "block" },
                          }}
                        >
                          Selecionado: {selectedMotorista.nomeMotorista}
                        </Typography>
                      )}
                    </Box>
                  </AccordionHeader>
                  <AccordionBody accordionId="3">
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        p: 1,
                        gap: 2,
                      }}
                    >
                      <Box
                        sx={{ display: "flex", gap: 1, alignItems: "center" }}
                      >
                        <FormControl fullWidth size="small">
                          <Autocomplete
                            fullWidth
                            size="small"
                            options={motoristas}
                            getOptionLabel={(option) => option.nomeMotorista}
                            value={selectedMotorista}
                            disabled={!selectedTransportadora}
                            onChange={(_, newValue) => {
                              setSelectedMotorista(newValue);
                            }}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                label="Selecione um Motorista"
                              />
                            )}
                            isOptionEqualToValue={(option, value) =>
                              option.idcMotorista === value.idcMotorista
                            }
                          />
                        </FormControl>

                        <IconButton
                          color="primary"
                          onClick={handleAddMotorista}
                          size="small"
                          sx={{
                            bgcolor: "primary.main",
                            color: "white",
                            "&:hover": { bgcolor: "primary.dark" },
                            minWidth: "40px",
                            height: "40px",
                          }}
                        >
                          <Add fontSize="small" />
                        </IconButton>
                      </Box>

                      {selectedMotorista && (
                        <Box
                          sx={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 1,
                            mt: 1,
                            p: 2,
                            border: "1px solid #e0e0e0",
                            borderRadius: "4px",
                          }}
                        >
                          <Typography
                            variant="subtitle2"
                            sx={{ fontWeight: "bold" }}
                          >
                            Detalhes do Motorista
                          </Typography>
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                            }}
                          >
                            <Typography variant="body2">Nome:</Typography>
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: "medium" }}
                            >
                              {selectedMotorista.nomeMotorista}
                            </Typography>
                          </Box>
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                            }}
                          >
                            <Typography variant="body2">CNH:</Typography>
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: "medium" }}
                            >
                              {selectedMotorista.carteiraHabilitacao}
                            </Typography>
                          </Box>
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                            }}
                          >
                            <Typography variant="body2">Observação:</Typography>
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: "medium" }}
                            >
                              {selectedMotorista.observacao}
                            </Typography>
                          </Box>
                        </Box>
                      )}
                    </Box>
                  </AccordionBody>
                </AccordionItem>

                <AccordionItem>
                  <AccordionHeader targetId="4">
                    Tabela de Ordens
                  </AccordionHeader>
                  <AccordionBody accordionId="4">
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        height: "100%",
                        overflow: "hidden",
                      }}
                    >
                      <Box
                        sx={{
                          p: 1,
                          display: "flex",
                          gap: 2,
                          alignItems: "center",
                          borderBottom: "1px solid #e0e0e0",
                          pb: 2,
                          mb: 1,
                        }}
                      >
                        <TextField
                          fullWidth
                          size="small"
                          variant="outlined"
                          placeholder="Buscar por número da ordem..."
                          value={searchText}
                          onChange={(e) => setSearchText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              buscarOrdemPorNumero(searchText);
                            }
                          }}
                          disabled={buscandoOrdem || !selectedTransportadora}
                          InputProps={{
                            endAdornment: (
                              <InputAdornment position="end">
                                <IconButton
                                  onClick={() =>
                                    buscarOrdemPorNumero(searchText)
                                  }
                                  disabled={
                                    buscandoOrdem || !selectedTransportadora
                                  }
                                >
                                  <SearchIcon />
                                </IconButton>
                              </InputAdornment>
                            ),
                          }}
                        />
                        <IconButton
                          color="primary"
                          onClick={handleAddOrdem}
                          disabled={!selectedTransportadora}
                          title="Adicionar Nova Ordem"
                          size="small"
                          sx={{
                            bgcolor: "primary.main",
                            color: "white",
                            "&:hover": { bgcolor: "primary.dark" },
                            "&.Mui-disabled": {
                              bgcolor: "action.disabledBackground",
                            },
                            minWidth: "40px",
                            height: "40px",
                          }}
                        >
                          <Add fontSize="small" />
                        </IconButton>

                        {isSearchMode && (
                          <Button
                            onClick={limparBusca}
                            size="small"
                            startIcon={<Clear />}
                          >
                            Limpar
                          </Button>
                        )}
                      </Box>

                      <TableContainer
                        sx={{
                          flex: 1,
                          "& th, & td": {
                            padding: { xs: "2px 4px", sm: "4px 8px" },
                            fontSize: { xs: "0.7rem", sm: "0.75rem" },
                            lineHeight: "1.1",
                          },
                        }}
                      >
                        <Table stickyHeader size="small">
                          <TableHead>
                            <TableRow
                              sx={{
                                "& th": {
                                  backgroundColor: "#f5f5f5",
                                  fontWeight: "600 !important",
                                  py: "4px",
                                },
                              }}
                            >
                              <TableCell
                                padding="checkbox"
                                sx={{ width: "32px" }}
                              >
                                <Checkbox
                                  color="primary"
                                  sx={{
                                    padding: { xs: "2px", sm: "3px" },
                                    "& svg": {
                                      width: { xs: "14px", sm: "16px" },
                                      height: { xs: "14px", sm: "16px" },
                                    },
                                  }}
                                  indeterminate={
                                    selectedRows.length > 0 &&
                                    selectedRows.length < dadosParaExibir.length
                                  }
                                  checked={
                                    dadosParaExibir.length > 0 &&
                                    selectedRows.length ===
                                      dadosParaExibir.length
                                  }
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      const newSelected = dadosParaExibir
                                        .map((n) => n.idcOrdem)
                                        .filter(
                                          (id): id is number =>
                                            id !== undefined,
                                        );
                                      setSelectedRows(newSelected);
                                    } else {
                                      setSelectedRows([]);
                                    }
                                  }}
                                />
                              </TableCell>
                              <TableCell>Número</TableCell>
                              <TableCell>Tipo</TableCell>
                              <TableCell>Rota</TableCell>
                              <TableCell>Fluxo</TableCell>
                              <TableCell
                                sx={{
                                  display: { xs: "none", sm: "table-cell" },
                                }}
                              >
                                Data
                              </TableCell>
                              <TableCell>Vol.</TableCell>
                              <TableCell>Qtde. SKU</TableCell>
                              <TableCell>Peso</TableCell>
                              <TableCell
                                sx={{
                                  display: { xs: "none", md: "table-cell" },
                                }}
                              >
                                Valor
                              </TableCell>
                            </TableRow>
                          </TableHead>
                          {dadosParaExibir.length === 0 ? (
                            <TableBody>
                              <TableRow>
                                <TableCell
                                  colSpan={9}
                                  align="center"
                                  sx={{ py: 4 }}
                                >
                                  <Typography
                                    variant="body2"
                                    color="text.secondary"
                                  >
                                    {isSearchMode
                                      ? `Nenhuma ordem encontrada para "${termoPesquisado}"`
                                      : !selectedTransportadora
                                      ? "Selecione uma transportadora para visualizar os pedidos"
                                      : "Nenhum pedido pendente encontrado para esta transportadora"}
                                  </Typography>
                                </TableCell>
                              </TableRow>
                            </TableBody>
                          ) : (
                            <TableBody>
                              {dadosParaExibir.map((ordem) => (
                                <TableRow
                                  key={ordem.idcOrdem}
                                  sx={{
                                    "&:hover td": {
                                      backgroundColor: "#fafafa",
                                    },
                                    "&.Mui-selected td": {
                                      backgroundColor: "#e3f2fd",
                                    },
                                  }}
                                  hover
                                  selected={selectedRows.includes(
                                    ordem.idcOrdem || 0,
                                  )}
                                  onClick={() => {
                                    const newSelected = [...selectedRows];
                                    const index = newSelected.indexOf(
                                      ordem.idcOrdem || 0,
                                    );
                                    if (index === -1) {
                                      newSelected.push(ordem.idcOrdem || 0);
                                    } else {
                                      newSelected.splice(index, 1);
                                    }
                                    setSelectedRows(newSelected);
                                  }}
                                >
                                  <TableCell padding="checkbox">
                                    <Checkbox
                                      color="primary"
                                      checked={selectedRows.includes(
                                        ordem.idcOrdem || 0,
                                      )}
                                      sx={{
                                        padding: { xs: "2px", sm: "3px" },
                                        "& svg": {
                                          width: { xs: "14px", sm: "16px" },
                                          height: { xs: "14px", sm: "16px" },
                                        },
                                      }}
                                    />
                                  </TableCell>
                                  <TableCell>{ordem.numero}</TableCell>
                                  <TableCell>
                                    <Typography
                                      sx={{
                                        color:
                                          mapTipoOperacao(
                                            ordem.tipoOperacao,
                                          ) === "Carga"
                                            ? "#2e7d32"
                                            : "#d32f2f",
                                        fontSize: {
                                          xs: "0.65rem",
                                          sm: "0.75rem",
                                        },
                                        fontWeight: 500,
                                      }}
                                    >
                                      {mapTipoOperacao(ordem.tipoOperacao)}
                                    </Typography>
                                  </TableCell>
                                  <TableCell>
                                    <Typography
                                      sx={{
                                        fontSize: {
                                          xs: "0.65rem",
                                          sm: "0.75rem",
                                        },
                                        color: ordem.nomeRota ? "#000" : "#999",
                                        fontStyle: ordem.nomeRota
                                          ? "normal"
                                          : "italic",
                                      }}
                                    >
                                      {ordem.nomeRota || "Sem rota"}
                                    </Typography>
                                  </TableCell>
                                  <TableCell>
                                    <Typography
                                      sx={{
                                        fontSize: {
                                          xs: "0.65rem",
                                          sm: "0.75rem",
                                        },
                                        color: ordem.idcFluxoOperacao
                                          ? "#000"
                                          : "#999",
                                        fontStyle: ordem.idcFluxoOperacao
                                          ? "normal"
                                          : "italic",
                                      }}
                                    >
                                      {fluxosMap.get(
                                        ordem.idcFluxoOperacao || 0,
                                      ) || "Sem fluxo"}
                                    </Typography>
                                  </TableCell>
                                  <TableCell
                                    sx={{
                                      display: { xs: "none", sm: "table-cell" },
                                    }}
                                  >
                                    <Typography
                                      sx={{
                                        color:
                                          new Date(
                                            ordem.data,
                                          ).toDateString() ===
                                          currentDate.toDateString()
                                            ? "#4CAF50"
                                            : "#000000",
                                        fontSize: {
                                          xs: "0.65rem",
                                          sm: "0.75rem",
                                        },
                                      }}
                                    >
                                      {format(
                                        new Date(ordem.data),
                                        "dd/MM/yyyy",
                                      )}
                                    </Typography>
                                  </TableCell>
                                  <TableCell>{ordem.numeroVolume}</TableCell>
                                  <TableCell>{ordem.quantidadeSKU}</TableCell>
                                  <TableCell>{ordem.peso}kg</TableCell>
                                  <TableCell
                                    sx={{
                                      display: {
                                        xs: "none",
                                        md: "table-cell",
                                      },
                                    }}
                                  >
                                    {ordem.valor.toLocaleString("pt-BR", {
                                      style: "currency",
                                      currency: "BRL",
                                    })}
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          )}
                        </Table>
                      </TableContainer>

                      {!isSearchMode && (
                        <Box
                          sx={{
                            borderTop: "1px solid #e0e0e0",
                            width: "100%",
                          }}
                        >
                          <TablePagination
                            component="div"
                            rowsPerPageOptions={[15, 25, 50]}
                            count={totalCount}
                            rowsPerPage={rowsPerPage}
                            page={page}
                            onPageChange={handleChangePage}
                            onRowsPerPageChange={handleChangeRowsPerPage}
                            labelRowsPerPage="Linhas:"
                            labelDisplayedRows={({ from, to, count }) =>
                              `${from}–${to} de ${
                                count !== -1 ? count : `mais de ${to}`
                              }`
                            }
                            sx={{
                              width: "100%",
                              "& .MuiTablePagination-toolbar": {
                                minHeight: "52px",
                                padding: "0 16px",
                                gap: 1,
                                alignItems: "center",
                                justifyContent: "flex-start",
                                flexWrap: "nowrap",
                                width: "100%",
                              },
                              "& .MuiTablePagination-selectLabel": {
                                margin: 0,
                                flexShrink: 0,
                                display: "flex",
                                alignItems: "center",
                              },
                              "& .MuiInputBase-root": {
                                margin: "0 8px",
                                display: "flex",
                                alignItems: "center",
                              },
                              "& .MuiTablePagination-displayedRows": {
                                margin: "0 8px",
                                display: "flex",
                                alignItems: "center",
                              },
                              "& .MuiTablePagination-actions": {
                                marginLeft: "auto !important",
                                flexShrink: 0,
                                display: "flex",
                                alignItems: "center",
                              },
                            }}
                          />
                        </Box>
                      )}
                    </Box>
                  </AccordionBody>
                </AccordionItem>
              </Accordion>
            </Box>

            {selectedRows.length > 0 && (
              <Box
                sx={{
                  flexShrink: 0,
                  p: { xs: 1, sm: 1.5 },
                  backgroundColor: "#f0f0f0",
                  borderTop: "1px solid #e0e0e0",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 1,
                  }}
                >
                  <Typography
                    variant="subtitle2"
                    sx={{ fontWeight: "bold", fontSize: "1rem" }}
                  >
                    Resumo da Seleção
                  </Typography>
                  <IconButton
                    size="small"
                    onClick={() =>
                      setTotalizadoresMinimizados(!totalizadoresMinimizados)
                    }
                    sx={{ padding: "2px" }}
                  >
                    {totalizadoresMinimizados ? <ExpandLess /> : <ExpandMore />}
                  </IconButton>
                </Box>

                {!totalizadoresMinimizados &&
                  veiculo &&
                  (() => {
                    const totalizadoresData = [
                      {
                        id: "peso",
                        label: "Peso",
                        currentValue: totalPeso,
                        maxValue: veiculo.pesoMax || 0,
                        unit: " kg",
                      },
                      {
                        id: "pedidos",
                        label: "Pedidos",
                        currentValue: totalPedidos,
                        maxValue: veiculo.ordemMax || 0,
                      },
                      {
                        id: "volumes",
                        label: "Volumes",
                        currentValue: totalVolumes,
                        maxValue: veiculo.volumeMax || 0,
                      },
                      {
                        id: "valor",
                        label: "Valor",
                        currentValue: totalValor,
                        maxValue: veiculo.valorMax || 0,
                        formatAsCurrency: true,
                      },
                    ];

                    const formatValue = (value: number, item: any) =>
                      item.formatAsCurrency
                        ? value.toLocaleString("pt-BR", {
                            style: "currency",
                            currency: "BRL",
                          })
                        : `${value}${item.unit || ""}`;

                    return (
                      <Box
                        sx={{
                          display: "grid",
                          gridTemplateColumns: "repeat(4, 1fr)",
                          gap: 1,
                          mb: 1,
                        }}
                      >
                        {totalizadoresData.map((item) => {
                          const isOverLimit = item.currentValue > item.maxValue;
                          const color = isOverLimit ? "error" : "success";
                          const percentage = Math.min(
                            100,
                            (item.currentValue / Math.max(item.maxValue, 1)) *
                              100,
                          );

                          return (
                            <Box
                              key={item.id}
                              sx={(theme) => ({
                                p: 1,
                                border: "1px solid",
                                borderColor: theme.palette[color].main,
                                borderRadius: "4px",
                                bgcolor: "grey.200",
                              })}
                            >
                              <Typography
                                variant="caption"
                                sx={(theme) => ({
                                  fontWeight: "bold",
                                  fontSize: "0.9rem",
                                  display: "block",
                                  color: theme.palette[color].dark,
                                })}
                              >
                                {item.label}:{" "}
                                {formatValue(item.currentValue, item)} /{" "}
                                {formatValue(item.maxValue, item)}
                              </Typography>
                              <Box
                                sx={{
                                  height: "4px",
                                  width: "100%",
                                  bgcolor: "grey.300",
                                  borderRadius: "2px",
                                  mt: 0.5,
                                }}
                              >
                                <Box
                                  sx={(theme) => ({
                                    height: "100%",
                                    width: `${percentage}%`,
                                    bgcolor: theme.palette[color].main,
                                    borderRadius: "2px",
                                    transition: "width 0.3s ease-in-out",
                                  })}
                                />
                              </Box>
                            </Box>
                          );
                        })}
                      </Box>
                    );
                  })()}

                <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={abrirModalAgendamento}
                    disabled={
                      selectedRows.length === 0 ||
                      !veiculo ||
                      !selectedTransportadora ||
                      !selectedMotorista ||
                      (veiculo && totalPeso > (veiculo.pesoMax || 0)) ||
                      (veiculo && totalPedidos > (veiculo.ordemMax || 0)) ||
                      (veiculo && totalVolumes > (veiculo.volumeMax || 0)) ||
                      (veiculo && totalValor > (veiculo.valorMax || 0))
                    }
                    size={"medium"}
                  >
                    Agendar ({selectedRows.length})
                  </Button>
                </Box>
              </Box>
            )}
          </Box>

          <Box
            sx={{
              width: {
                xs: "100%",
                lg: "34%",
                xl: "34%",
              },
              display: "flex",
              flexDirection: "column",
              backgroundColor: "#fff",
              borderRadius: 2,
              boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.1)",
              overflow: "hidden",
              minHeight: { xs: "400px", lg: "auto" },
            }}
          >
            <Box sx={{ flex: 1, p: 0, overflow: "hidden" }}>
              <StyledPaper
                sx={{
                  m: 0,
                  p: 1,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  overflow: "hidden",
                }}
              >
                <CalendarioComGrafico
                  agendamentos={agendamentosFiltrados}
                  ordensPendentes={ordensFiltradas}
                  dataAtual={currentDate}
                  modoVisualizacao={modoVisualizacao}
                  onDayClick={handleDayClick}
                  onPrevMonth={handlePrevMonth}
                  onNextMonth={handleNextMonth}
                  onChangeModo={handleChangeModo}
                  onGraficoClick={handleGraficoClick}
                  modos={modosAgendamento}
                  mostrarSeletorModo={true}
                  mostrarGrafico={true}
                  tituloGrafico="Agendamentos do Dia"
                  configuracaoBarras={{
                    carga: {
                      nome: "Cargas",
                      cor: "#2e7d32",
                    },
                    descarga: {
                      nome: "Descargas",
                      cor: "#d32f2f",
                    },
                  }}
                  siteInfo={siteInfo}
                  compacto={true}
                  style={{ height: "100%" }}
                />
              </StyledPaper>
            </Box>
          </Box>
        </Box>
      </Box>

      <Dialog
        open={modalAgendamento}
        onClose={() => {
          setModalAgendamento(false);
          setModalErro(null);
          setDataHoraAgendamento(null);
          setRotaConfirmada(null);
          setFluxoConfirmado(null);
        }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ pb: 1 }}>Confirmar Agendamento</DialogTitle>
        <DialogContent sx={{ pb: 1 }}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 1,
              mb: 2,
              "& .MuiTypography-root": { fontSize: "0.875rem" },
            }}
          >
            <Box sx={{ display: "flex", justifyContent: "space-between" }}>
              <Typography sx={{ fontWeight: "600" }}>Data:</Typography>
              <Typography>{format(currentDate, "dd/MM/yyyy")}</Typography>
            </Box>
            <Box sx={{ display: "flex", justifyContent: "space-between" }}>
              <Typography sx={{ fontWeight: "600" }}>Pedidos:</Typography>
              <Typography>{selectedRows.length}</Typography>
            </Box>
            <Box sx={{ display: "flex", justifyContent: "space-between" }}>
              <Typography sx={{ fontWeight: "600" }}>Veículo:</Typography>
              <Typography>{veiculo?.placaVeiculo}</Typography>
            </Box>
            <Box sx={{ display: "flex", justifyContent: "space-between" }}>
              <Typography sx={{ fontWeight: "600" }}>Tipo:</Typography>
              <Typography
                sx={{
                  color:
                    mapTipoOperacao(
                      ordens.find((o) => selectedRows.includes(o.idcOrdem || 0))
                        ?.tipoOperacao || 1,
                    ) === "Carga"
                      ? "#2e7d32"
                      : "#d32f2f",
                  fontWeight: "500",
                }}
              >
                {mapTipoOperacao(
                  ordens.find((o) => selectedRows.includes(o.idcOrdem || 0))
                    ?.tipoOperacao || 1,
                )}
              </Typography>
            </Box>
            {selectedMotorista && (
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  gridColumn: "1 / -1",
                }}
              >
                <Typography sx={{ fontWeight: "600" }}>Motorista:</Typography>
                <Typography>{selectedMotorista.nomeMotorista}</Typography>
              </Box>
            )}
            {rotaConfirmada && (
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  gridColumn: "1 / -1",
                }}
              >
                <Typography sx={{ fontWeight: "600" }}>Rota:</Typography>
                <Typography>{rotaConfirmada.nomeRota}</Typography>
              </Box>
            )}
          </Box>

          <TextField
            fullWidth
            multiline
            rows={4}
            label="Observações"
            type="text"
            value={observacao}
            onChange={(e) => {
              setObservacao(e.target.value);
            }}
            sx={{ mb: 1.5 }}
          />

          <TextField
            fullWidth
            label="Horário do Agendamento"
            type="time"
            size="small"
            value={
              dataHoraAgendamento ? format(dataHoraAgendamento, "HH:mm") : ""
            }
            onChange={(e) => {
              const valorInput = e.target.value;
              if (valorInput) {
                const [hora, minuto] = valorInput.split(":").map(Number);
                const novaData = new Date(currentDate);
                novaData.setHours(hora, minuto, 0, 0);
                setDataHoraAgendamento(novaData);
              } else {
                setDataHoraAgendamento(null);
              }
            }}
            sx={{ mb: 1.5 }}
          />

          {modalErro && (
            <Alert severity="error" sx={{ mt: 1 }}>
              {modalErro}
            </Alert>
          )}
        </DialogContent>
        <DialogActions sx={{ pt: 1 }}>
          <Button
            color="inherit"
            onClick={() => {
              setModalAgendamento(false);
              setModalErro(null);
              setDataHoraAgendamento(null);
              setRotaConfirmada(null);
            }}
          >
            Cancelar
          </Button>
          <Button
            color="primary"
            variant="contained"
            onClick={processarAgendamento}
          >
            Confirmar Agendamento
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={openRotaDialog}
        onClose={() => {
          setOpenRotaDialog(false);
          setRotaSelecionada(null);
          setRotasDisponiveis([]);
          setIsSelecionandoRotaTransportadora(false);
        }}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            m: 2,
            width: "calc(100% - 32px)",
            maxWidth: "500px",
          },
        }}
      >
        <DialogTitle>Seleção de Rota</DialogTitle>
        <DialogContent>
          {isSelecionandoRotaTransportadora ? (
            <Alert severity="info" sx={{ mb: 3 }}>
              As ordens selecionadas não possuem rotas definidas. Selecione uma
              rota da transportadora para prosseguir com o agendamento:
            </Alert>
          ) : (
            <Alert severity="warning" sx={{ mb: 3 }}>
              As ordens selecionadas possuem rotas divergentes. Selecione uma
              rota para prosseguir com o agendamento:
            </Alert>
          )}

          {!isSelecionandoRotaTransportadora && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" sx={{ mb: 2 }}>
                <strong>Distribuição das rotas:</strong>
              </Typography>
              <List dense>
                {rotasDisponiveis.map((rota) => (
                  <ListItem key={rota.idcRota} sx={{ py: 0.5 }}>
                    <Typography variant="body2">
                      • {rota.nomeRota}: {rota.quantidadeOrdens}{" "}
                      {rota.quantidadeOrdens === 1 ? "ordem" : "ordens"}
                    </Typography>
                  </ListItem>
                ))}
              </List>
            </Box>
          )}

          <Typography variant="body2" sx={{ mb: 2, fontWeight: "bold" }}>
            Selecione a rota para o agendamento:
          </Typography>

          <Box sx={{ maxHeight: "300px", overflow: "auto" }}>
            <RadioGroup
              value={rotaSelecionada || ""}
              onChange={(e) => setRotaSelecionada(Number(e.target.value))}
            >
              {rotasDisponiveis.map((rota) => (
                <FormControlLabel
                  key={rota.idcRota}
                  value={rota.idcRota}
                  control={<Radio />}
                  label={
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: "medium" }}>
                        {rota.nomeRota}
                      </Typography>
                      {!isSelecionandoRotaTransportadora && (
                        <Typography variant="caption" color="text.secondary">
                          {rota.quantidadeOrdens}{" "}
                          {rota.quantidadeOrdens === 1 ? "ordem" : "ordens"}
                        </Typography>
                      )}
                    </Box>
                  }
                />
              ))}
            </RadioGroup>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button
            color="inherit"
            onClick={() => {
              setOpenRotaDialog(false);
              setRotaSelecionada(null);
              setRotasDisponiveis([]);
              setIsSelecionandoRotaTransportadora(false);
            }}
          >
            Cancelar
          </Button>
          <Button
            color="primary"
            variant="contained"
            onClick={handleConfirmarRota}
            disabled={!rotaSelecionada}
          >
            Prosseguir
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={openFluxoDialog}
        onClose={() => {
          setOpenFluxoDialog(false);
          setFluxoSelecionado(null);
          setFluxosDisponiveis([]);
          setIsSelecionandoFluxoEmpresa(false);
        }}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            m: 2,
            width: "calc(100% - 32px)",
            maxWidth: "500px",
          },
        }}
      >
        <DialogTitle>Seleção de Fluxo de Operação</DialogTitle>
        <DialogContent>
          {isSelecionandoFluxoEmpresa ? (
            <Alert severity="info" sx={{ mb: 3 }}>
              As ordens selecionadas não possuem um fluxo de operação. Selecione
              um fluxo da empresa para prosseguir com o agendamento:
            </Alert>
          ) : (
            <Alert severity="warning" sx={{ mb: 3 }}>
              As ordens selecionadas possuem fluxos divergentes. Selecione um
              fluxo para prosseguir com o agendamento:
            </Alert>
          )}

          {!isSelecionandoFluxoEmpresa && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" sx={{ mb: 2 }}>
                <strong>Distribuição dos fluxos:</strong>
              </Typography>
              <List dense>
                {fluxosDisponiveis.map((fluxo) => (
                  <ListItem key={fluxo.idcFluxoOperacao} sx={{ py: 0.5 }}>
                    <Typography variant="body2">
                      • {fluxo.nomeFluxoOperacao}: {fluxo.quantidadeOrdens}{" "}
                      {fluxo.quantidadeOrdens === 1 ? "ordem" : "ordens"}
                    </Typography>
                  </ListItem>
                ))}
              </List>
            </Box>
          )}

          <Typography variant="body2" sx={{ mb: 2, fontWeight: "bold" }}>
            Selecione o fluxo para o agendamento:
          </Typography>

          <Box sx={{ maxHeight: "300px", overflow: "auto" }}>
            <RadioGroup
              value={fluxoSelecionado || ""}
              onChange={(e) => setFluxoSelecionado(Number(e.target.value))}
            >
              {fluxosDisponiveis.map((fluxo) => (
                <FormControlLabel
                  key={fluxo.idcFluxoOperacao}
                  value={fluxo.idcFluxoOperacao}
                  control={<Radio />}
                  label={
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: "medium" }}>
                        {fluxo.nomeFluxoOperacao}
                      </Typography>
                      {!isSelecionandoFluxoEmpresa && (
                        <Typography variant="caption" color="text.secondary">
                          {fluxo.quantidadeOrdens}{" "}
                          {fluxo.quantidadeOrdens === 1 ? "ordem" : "ordens"}
                        </Typography>
                      )}
                    </Box>
                  }
                />
              ))}
            </RadioGroup>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button
            color="inherit"
            onClick={() => {
              setOpenFluxoDialog(false);
              setFluxoSelecionado(null);
              setFluxosDisponiveis([]);
              setIsSelecionandoFluxoEmpresa(false);
            }}
          >
            Cancelar
          </Button>
          <Button
            color="primary"
            variant="contained"
            onClick={handleConfirmarFluxo}
            disabled={!fluxoSelecionado}
          >
            Prosseguir
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={openVeiculoDialog}
        onClose={() => setOpenVeiculoDialog(false)}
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
          Cadastrar Veículo
        </DialogTitle>
        <DialogContent>
          <VeiculoForm
            veiculo={currentVeiculo as Veiculo}
            onSubmit={handleSubmitVeiculo}
            onCancel={() => setOpenVeiculoDialog(false)}
            tipos={tiposVeiculo}
            modelos={modelos}
            situacoes={situacoes}
            transportadoras={transportadoras}
            setIdTipoVeiculoSelecionado={setIdTipoVeiculoDialog}
          />
        </DialogContent>
      </Dialog>

      <MotoristaModal
        open={openMotoristaDialog}
        onClose={() => setOpenMotoristaDialog(false)}
        motorista={currentMotorista}
        isEditing={false}
        transportadoras={transportadoras}
        onSubmit={handleSubmitMotorista}
      />

      {openOrdemDialog && (
        <OrdemModal
          open={openOrdemDialog}
          onClose={() => setOpenOrdemDialog(false)}
          ordem={currentOrdem}
          isEditing={false}
          onSave={handleSaveOrdem}
          transportadoras={transportadoras}
          locais={locais}
          fluxosOperacao={fluxosOperacao}
          rotas={rotas}
          loadingRotas={loadingRotas}
          carregarRotas={carregarRotas}
        />
      )}
    </Box>
  );
};

export default AgendamentoPage;