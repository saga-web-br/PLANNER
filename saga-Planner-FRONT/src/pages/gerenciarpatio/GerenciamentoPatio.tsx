/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect, useCallback, useMemo } from "react";
import Navbar from "../../components/Navbar/Navbar";
import {
  Box,
  Typography,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
  Snackbar,
  Chip,
  Card,
  CardContent,
  CircularProgress,
  TablePagination,
  TableFooter,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Divider,
  useTheme,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
  Checkbox,
  FormControlLabel,
  Paper,
  Tab,
  Tabs,
  Accordion, // Adicionado
  AccordionSummary, // Adicionado
  AccordionDetails,
  ListItemButton, // Adicionado
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  Refresh as RefreshIcon,
  Clear as ClearIcon,
  Link as LinkIcon,
  Visibility as VisibilityIcon,
  ExitToApp as ExitToAppIcon,
  ExpandMore as ExpandMoreIcon, // Adicionado
} from "@mui/icons-material";

import {
  BodyModal,
  FooterModal,
  HeaderModal,
  Modal,
} from "../../components/Modal";

import StyledPaper from "../../components/StyledPaper";

import api from "../../services/api";
import { idEmpresa } from "../../services/globals";
import { LocalDTO, AgendamentoResponseDTO } from "../../interfaces/agendamento";
import { PageHeader } from "../../components/PageHeader";
import { ITransportadora } from "../../interfaces/transportadora";
import {
  consultarSituacaoDocas,
  SituacaoRespostaWms,
  type SituacaoAgendamentoWms,
  type SituacaoDocasWms,
} from "@/features/wms/api";

// --- INTERFACES NECESSÁRIAS ---
interface AgendamentoEmEsperaDTO {
  idcAgendamento: number;
  idcSite: number;
  codigoAgendamento?: string;
  data: string;
  dataChegada?: string;
  dataInicioAtendimento?: string;
  idcMotorista?: number;
  nomeMotorista?: string;
  cpfMotorista?: string;
  idcVeiculo?: number;
  placaVeiculo?: string;
  nomeModeloVeiculo?: string;
  idcLocal?: number;
  nomeLocal?: string;
  idcRota?: number;
  codigoRota?: string;
  nomeRota?: string;
  idcFluxoOperacao?: number;
  nomeFluxoOperacao?: string;
  nomeTransportadora?: string;
  liberadoParaDoca: boolean;
  servicosRealizados?: string;
  proximoLocal?: string;
  idcTransportadora?: number; // Adicionado para filtro
}

const WAITING_TIME_TOLERANCE_MS = 60 * 60 * 1000;

interface LocalPatio {
  id: number;
  nome: string;
  status: "disponivel" | "ocupado";
  localDescricao: string;
  tipoLocalNome: string;
  idcTipoLocal: number;
  tipoCargaEspera?: "carga" | "espera";
  quantidadeAtualVeiculo: number;
  quantidadeMaxVeiculo: number;
}

interface VeiculoEspera {
  idcAgendamento: number;
  placa: string;
  motorista: string;
  pesoKg: number;
  volume: number;
  dataEntrada: string;
  status: string;
  originalAgendamento: AgendamentoResponseDTO;
  liberadoParaDoca: boolean;
  servicosRealizados?: string;
  proximoLocal?: string;
  nomeFluxoOperacao?: string;
  nomeTransportadora?: string;
}

interface AlertState {
  open: boolean;
  message: string;
  severity: "success" | "error" | "warning" | "info";
}

interface OpcaoFiltroLocalEspera {
  id: number;
  nome: string;
}

interface CabecalhoChecklistDTO {
  idcCabecalhoCheckList: number;
  idcChecklist: number;
  nomChkLst: string;
  dataLancamento: string;
  idcUsuario: number;
  textoObservacao: string;
}

// Correspondem aos DTOs de ChecklistRespondido do backend
interface PerguntaRespondidaDTO {
  idcPerChkLst: number;
  textoPerguntaChecklist: string;
  numeroItemChecklist: number;
  perguntaObrigatoria: boolean;
  idcRespostaEscolhida: number | null;
  textoRespostaEscolhida: string | null;
  pontosObtidos: number;
  observacaoDaResposta: string | null;
}

interface GrupoRespondidoDTO {
  idcGrpChkLst: number;
  nomeGrupoChecklist: string;
  numeroItemGrupo: number;
  perguntas: PerguntaRespondidaDTO[];
}

interface ChecklistRespondidoDTO {
  idcCabecalhoCheckList: number;
  idcChecklist: number;
  nomChkLst: string;
  dataLancamento: string;
  idcUsuario: number;
  textoObservacaoGeral: string | null;
  grupos: GrupoRespondidoDTO[];
}

const DetalhesAgendamentoModal: React.FC<{
  open: boolean;
  onClose: () => void;
  agendamento: VeiculoEspera | null;
}> = ({ open, onClose, agendamento }) => {
  const [activeTab, setActiveTab] = useState<number>(0);

  // Estados para a nova lógica de checklists
  const [cabecalhos, setCabecalhos] = useState<CabecalhoChecklistDTO[]>([]);
  const [loadingCabecalhos, setLoadingCabecalhos] = useState(false);
  const [checklistSelecionado, setChecklistSelecionado] = useState<ChecklistRespondidoDTO | null>(null);
  const [loadingRespostas, setLoadingRespostas] = useState(false);
  const [idCabecalhoSelecionado, setIdCabecalhoSelecionado] = useState<number | null>(null);

  // Busca a LISTA de cabeçalhos de checklists preenchidos
  const fetchCabecalhos = useCallback(async () => {
    if (!agendamento) return;

    setLoadingCabecalhos(true);
    setCabecalhos([]); // Limpa antes de buscar
    setChecklistSelecionado(null); // Limpa detalhes
    setIdCabecalhoSelecionado(null);

    try {
      const response = await api.get<CabecalhoChecklistDTO[]>(
        `/Checklist/agendamento/${agendamento.idcAgendamento}/cabecalhos`,
      );
      setCabecalhos(response.data || []);
    } catch (error: any) {
      console.error("Erro ao buscar cabeçalhos de checklists:", error);
      if (error.response?.status !== 404) {
        // Apenas mostra erro se não for 'Não Encontrado'
        alert("Erro ao buscar histórico de checklists.");
      }
      setCabecalhos([]);
    } finally {
      setLoadingCabecalhos(false);
    }
  }, [agendamento]);

  // Busca as RESPOSTAS DETALHADAS de um checklist selecionado
  const handleSelecionarChecklist = useCallback(async (idcCabecalho: number) => {
    setIdCabecalhoSelecionado(idcCabecalho);
    setLoadingRespostas(true);
    setChecklistSelecionado(null);

    try {
      const response = await api.get<ChecklistRespondidoDTO>(
        `/Checklist/movimentacao/${idcCabecalho}/respostas`,
      );
      setChecklistSelecionado(response.data);
    } catch (error) {
      console.error("Erro ao buscar respostas do checklist:", error);
      alert("Não foi possível carregar os detalhes deste checklist.");
    } finally {
      setLoadingRespostas(false);
    }
  }, []);

  // Efeito para buscar os cabeçalhos quando a aba de checklist é ativada
  useEffect(() => {
    if (open && agendamento && activeTab === 1) {
      fetchCabecalhos();
    } else if (!open) {
      // Limpa tudo ao fechar o modal
      setActiveTab(0);
      setCabecalhos([]);
      setChecklistSelecionado(null);
      setIdCabecalhoSelecionado(null);
    }
  }, [open, agendamento, activeTab, fetchCabecalhos]);

  if (!agendamento) return null;

  const { originalAgendamento: ag } = agendamento;

  const renderRespostas = () => {
    if (loadingRespostas) {
      return (
        <Box display="flex" justifyContent="center" alignItems="center" height="100%">
          <CircularProgress />
          <Typography sx={{ ml: 2 }}>Carregando respostas...</Typography>
        </Box>
      );
    }

    if (!checklistSelecionado) {
      return (
        <Box display="flex" justifyContent="center" alignItems="center" height="100%">
          <Typography color="text.secondary">
            Selecione um checklist da lista para ver os detalhes.
          </Typography>
        </Box>
      );
    }

    return (
      <Box>
        <Typography variant="h6">{checklistSelecionado.nomChkLst}</Typography>
        {checklistSelecionado.textoObservacaoGeral && (
          <Paper variant="outlined" sx={{ p: 1, my: 1, bgcolor: 'grey.100' }}>
            <Typography variant="caption" color="text.secondary">Observação Geral:</Typography>
            <Typography variant="body2">{checklistSelecionado.textoObservacaoGeral}</Typography>
          </Paper>
        )}
        {checklistSelecionado.grupos.map((grupo) => (
          <Accordion key={grupo.idcGrpChkLst} defaultExpanded>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography sx={{ fontWeight: 'bold' }}>{grupo.nomeGrupoChecklist}</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <List dense disablePadding>
                {grupo.perguntas.map((pergunta, index) => (
                  <React.Fragment key={pergunta.idcPerChkLst}>
                    <ListItem sx={{ display: 'block', alignItems: 'flex-start' }}>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {pergunta.numeroItemChecklist}. {pergunta.textoPerguntaChecklist}
                      </Typography>
                      <Box sx={{ pl: 2, mt: 0.5 }}>
                        {pergunta.textoRespostaEscolhida ? (
                          <>
                            <Chip
                              label={pergunta.textoRespostaEscolhida}
                              color="primary"
                              size="small"
                              variant="filled"
                            />
                            <Typography variant="caption" sx={{ ml: 1 }}>
                              ({pergunta.pontosObtidos} pontos)
                            </Typography>
                          </>
                        ) : (
                          <Chip label="Não respondido" size="small" />
                        )}
                        {pergunta.observacaoDaResposta && (
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                            Obs: {pergunta.observacaoDaResposta}
                          </Typography>
                        )}
                      </Box>
                    </ListItem>
                    {index < grupo.perguntas.length - 1 && <Divider component="li" />}
                  </React.Fragment>
                ))}
              </List>
            </AccordionDetails>
          </Accordion>
        ))}
      </Box>
    );
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle sx={{ fontWeight: "bold" }}>
        Detalhes do Agendamento
        <Chip label={ag.veiculo?.placaVeiculo || "N/A"} color="primary" sx={{ ml: 2 }} />
      </DialogTitle>

      <Box sx={{ borderBottom: 1, borderColor: "divider", px: 3 }}>
        <Tabs value={activeTab} onChange={(_, newValue) => setActiveTab(newValue)}>
          <Tab label="Informações Gerais" />
          <Tab label="Histórico de Checklists" />
        </Tabs>
      </Box>

  <DialogContent dividers sx={{ minHeight: "400px", bgcolor: "grey.50" }}>
        {activeTab === 0 && (
          <Box>
            {!agendamento.liberadoParaDoca && (
              <Box
                sx={{
                  backgroundColor: "#ffebee",
                  border: "2px solid #f44336",
                  borderRadius: 2,
                  p: 2,
                  mb: 3,
                }}
              >
                <Typography
                  variant="h6"
                  sx={{ color: "#d32f2f", fontWeight: "bold", mb: 1 }}
                >
                  🚫 Agendamento Não Liberado para Doca
                </Typography>
                <Typography variant="body1" sx={{ color: "#d32f2f" }}>
                  Este agendamento não pode prosseguir no fluxo atual.
                  {agendamento.proximoLocal && (
                    <>
                      <br />
                      <strong>Próximo passo necessário:</strong>{" "}
                      {agendamento.proximoLocal}
                    </>
                  )}
                </Typography>
              </Box>
            )}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: 2,
                mb: 2,
              }}
            >
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Código do Agendamento
                </Typography>
                <Typography variant="body1">{ag.codigoAgendamento}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Motorista
                </Typography>
                <Typography variant="body1">
                  {ag.motorista?.nomeMotorista || "Não informado"}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Peso Total
                </Typography>
                <Typography variant="body1">
                  {agendamento.pesoKg.toLocaleString("pt-BR")} kg
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Volume Total
                </Typography>
                <Typography variant="body1">
                  {agendamento.volume.toLocaleString("pt-BR")}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Rota
                </Typography>
                <Typography variant="body1">
                  {ag.rota?.nomeRota || "Não definida"}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Hora Prevista
                </Typography>
                <Typography variant="body1">
                  {ag.data
                    ? new Date(ag.data).toLocaleTimeString("pt-BR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "Não definida"}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Hora de Chegada
                </Typography>
                <Typography variant="body1">
                  {ag.dataChegada
                    ? new Date(ag.dataChegada).toLocaleTimeString("pt-BR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "Não definida"}
                </Typography>
              </Box>
            </Box>

            {ag.ordens && ag.ordens.length > 0 && (
              <Box sx={{ gridColumn: "1 / -1" }}>
                <Divider sx={{ my: 2 }} />
                <Typography variant="h6" sx={{ fontWeight: "medium", mb: 1 }}>
                  Ordens Associadas ({ag.ordens.length})
                </Typography>
                <Paper
                  variant="outlined"
                  sx={{ maxHeight: "200px", overflowY: "auto" }}
                >
                  <List dense disablePadding>
                    {ag.ordens.map((ordem, index) => (
                      <React.Fragment key={ordem.idcOrdem || index}>
                        <ListItem>
                          <ListItemText
                            primary={`Ordem: ${ordem.numero}`}
                            secondary={`Peso: ${ordem.peso.toLocaleString(
                              "pt-BR",
                            )} kg | Volume: ${ordem.numeroVolume}`}
                          />
                        </ListItem>
                        {index < (ag.ordens?.length ?? 0) - 1 && (
                          <Divider component="li" />
                        )}
                      </React.Fragment>
                    ))}
                  </List>
                </Paper>
              </Box>
            )}
          </Box>
        )}
        {activeTab === 1 && (
          <Box display="flex" height="100%" minHeight="450px">
            {/* Painel Esquerdo: Lista de Cabeçalhos */}
            <Paper
              sx={{
                width: 320,
                flexShrink: 0,
                borderRight: '1px solid',
                borderColor: 'divider',
                overflowY: 'auto',
              }}
              square
              elevation={0}
            >
              {loadingCabecalhos ? (
                <Box p={2} textAlign="center"><CircularProgress size={24} /></Box>
              ) : cabecalhos.length > 0 ? (
                <List component="nav" dense>
                  {cabecalhos.map((cab) => (
                    <ListItemButton
                      key={cab.idcCabecalhoCheckList}
                      selected={idCabecalhoSelecionado === cab.idcCabecalhoCheckList}
                      onClick={() => handleSelecionarChecklist(cab.idcCabecalhoCheckList)}
                    >
                      <ListItemText
                        primary={cab.nomChkLst}
                        secondary={new Date(cab.dataLancamento).toLocaleString('pt-BR')}
                        primaryTypographyProps={{ fontWeight: 'medium' }}
                      />
                    </ListItemButton>
                  ))}
                </List>
              ) : (
                <Typography sx={{ p: 2 }} color="text.secondary" textAlign="center">
                  Nenhum checklist foi preenchido para este agendamento.
                </Typography>
              )}
            </Paper>

            {/* Painel Direito: Detalhes das Respostas */}
            <Box flexGrow={1} p={2} sx={{ overflowY: 'auto' }}>
              {renderRespostas()}
            </Box>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="primary">Fechar</Button>
      </DialogActions>
    </Dialog>
  );
};

const GerenciamentoPatio: React.FC = () => {
  const siteID = useMemo(
    () => Number(localStorage.getItem("SITE_ID") || 0),
    [],
  );

  const theme = useTheme();
  const [locaisCarga, setLocaisCarga] = useState<LocalPatio[]>([]);
  const [agendamentosEspera, setAgendamentosEspera] = useState<VeiculoEspera[]>(
    [],
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [filtroIdcLocalEsperaSelecionado, setFiltroIdcLocalEsperaSelecionado] =
    useState<string>("");
  const [opcoesFiltroLocalEspera, setOpcoesFiltroLocalEspera] = useState<
    OpcaoFiltroLocalEspera[]
  >([]);
  const [localSelecionado, setLocalSelecionado] = useState<LocalPatio | null>(
    null,
  );
  const [tipoOperacaoFiltro, setTipoOperacaoFiltro] = useState<number>(1); // 1=descarga, 2=carga
  const [agendamentoSelecionado, setAgendamentoSelecionado] =
    useState<VeiculoEspera | null>(null);
  const [alertState, setAlertState] = useState<AlertState>({
    open: false,
    message: "",
    severity: "success",
  });
  const [page, setPage] = useState<number>(0);
  const [rowsPerPage] = useState<number>(15);

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState<boolean>(false);
  const [modalLocalData, setModalLocalData] = useState<LocalPatio | null>(null);
  const [modalAgendamentos, setModalAgendamentos] = useState<
    AgendamentoResponseDTO[]
  >([]);
  const [modalLoading, setModalLoading] = useState<boolean>(false);
  const [_, setForceUpdate] = useState({});
  const [confirmExitDialogOpen, setConfirmExitDialogOpen] = useState(false);
  const [agendamentoParaSaida, setAgendamentoParaSaida] =
    useState<AgendamentoResponseDTO | null>(null);
  const [localParaSaida, setLocalParaSaida] = useState<LocalPatio | null>(null);

  const [listaTransportadoras, setListaTransportadoras] = useState<
    ITransportadora[]
  >([]);
  const [filtroTransportadoraId, setFiltroTransportadoraId] =
    useState<string>("");

  const [chamarProximoAgendamento, setChamarProximoAgendamento] =
    useState(false);
  const [proximoAgendamentoDisponivel, setProximoAgendamentoDisponivel] =
    useState<VeiculoEspera | null>(null);

  const [situacaoWms, setSituacaoWms] = useState<SituacaoDocasWms | null>(null);

  /** Situação no WMS dos veículos de cada doca, pelo id do local. */
  const wmsPorDoca = useMemo(() => {
    const porDoca = new Map<number, SituacaoAgendamentoWms[]>();
    for (const agendamento of situacaoWms?.agendamentos ?? []) {
      porDoca.set(agendamento.idcLocal, [...(porDoca.get(agendamento.idcLocal) ?? []), agendamento]);
    }
    return porDoca;
  }, [situacaoWms]);

  const fetchBackendData = useCallback(
    async (showLoading = false) => {
      if (showLoading) setLoading(true);

      // Sem esperar: o WMS pode levar até 30 s e não deve segurar o resto da tela.
      consultarSituacaoDocas(siteID)
        .then(setSituacaoWms)
        .catch(() => setSituacaoWms(null));

      try {
        const [
          locaisCargaResponse,
          locaisEsperaResponse,
          transportadorasResponse,
        ] = await Promise.all([
          api.get<LocalDTO[]>(`/Locais/listar-locais-por-tipo-operacao`, {
            params: {
              idcSite: siteID,
              idcsTipoOperacao: tipoOperacaoFiltro === 1 ? "1" : "2", // Filtra docas de carga OU descarga
            },
          }),
          api.get<LocalDTO[]>(`/Locais/listar-locais-por-tipo-operacao`, {
            params: { idcSite: siteID, idcsTipoOperacao: "4" }, // Locais de Espera
          }),
          api.get<ITransportadora[]>(`/Transportadora?idcEmpresa=${idEmpresa}`),
        ]);

        // Busca agendamentos esperando pela OPERAÇÃO (Carga/Descarga), não necessariamente pelo local
        const agendamentosResponse = await api.get<AgendamentoEmEsperaDTO[]>(
          `/Agendamento/agendamentosEsperando`, // Endpoint que retorna quem está apto para ir para doca
          {
            params: {
              idcSite: siteID,
              idcTipoOperacao: tipoOperacaoFiltro, // Filtra por Carga ou Descarga
              // Removido idcTipoLocal pois a API agendamentosEsperando já deve saber quem está na espera correta
            },
          },
        );

        const mapApiLocalToLocalPatio = (apiLocal: LocalDTO): LocalPatio => ({
          id: apiLocal.idcLocal,
          nome: apiLocal.codigoLocal,
          status: apiLocal.ocupado ? "ocupado" : "disponivel",
          localDescricao: apiLocal.nomeLocal,
          tipoLocalNome: apiLocal.tipoLocal,
          idcTipoLocal: apiLocal.idcTipoLocal,
          tipoCargaEspera: apiLocal.tipoCargaEspera,
          quantidadeAtualVeiculo: apiLocal.quantidadeAtualVeiculo,
          quantidadeMaxVeiculo: apiLocal.quantidadeMaxVeiculo,
        });

        setLocaisCarga(locaisCargaResponse.data.map(mapApiLocalToLocalPatio));

        const locaisEsperaParaOpcoes: OpcaoFiltroLocalEspera[] =
          locaisEsperaResponse.data.map((local) => ({
            id: local.idcLocal,
            nome: local.nomeLocal || local.codigoLocal,
          }));
        setOpcoesFiltroLocalEspera(locaisEsperaParaOpcoes);

        setListaTransportadoras(transportadorasResponse.data || []);

        const transformedAgendamentos: VeiculoEspera[] =
          agendamentosResponse.data.map((ag) => {
            // Calcula peso e volume aqui se a API agendamentosEsperando não trouxer
            // Se ela trouxer, use os valores diretamente
            return {
              idcAgendamento: ag.idcAgendamento,
              placa: ag.placaVeiculo || "N/A",
              motorista: ag.nomeMotorista || "N/A",
              pesoKg: 0, // Precisa buscar detalhes para ter isso
              volume: 0, // Precisa buscar detalhes para ter isso
              dataEntrada: ag.dataChegada || ag.data, // Usar dataChegada se disponível
              status: "AGUARDANDO",
              liberadoParaDoca: ag.liberadoParaDoca,
              servicosRealizados: ag.servicosRealizados,
              proximoLocal: ag.proximoLocal,
              nomeFluxoOperacao: ag.nomeFluxoOperacao,
              nomeTransportadora: ag.nomeTransportadora,
              originalAgendamento: {
                // Guarda os dados originais para o modal
                idcAgendamento: ag.idcAgendamento,
                idcSite: ag.idcSite,
                codigoAgendamento: ag.codigoAgendamento || "",
                data: ag.data,
                dataChegada: ag.dataChegada,
                dataInicioAtendimento: ag.dataInicioAtendimento,
                idcLocal: ag.idcLocal, // Local atual (de espera)
                idcRota: ag.idcRota,
                idcTipoPedido: tipoOperacaoFiltro, // Assumindo 1=Descarga, 2=Carga
                nomeFluxoOperacao: ag.nomeFluxoOperacao,
                nomeTransportadora: ag.nomeTransportadora,
                idcTransportadora: ag.idcTransportadora, // Adicionado
                veiculo: ag.placaVeiculo
                  ? ({
                      placaVeiculo: ag.placaVeiculo,
                      nomeModeloVeiculo: ag.nomeModeloVeiculo,
                    } as any)
                  : null,
                motorista: ag.nomeMotorista
                  ? ({
                      nomeMotorista: ag.nomeMotorista,
                      cpfMotorista: ag.cpfMotorista,
                    } as any)
                  : null,
                rota: ag.nomeRota
                  ? ({
                      nomeRota: ag.nomeRota,
                      codigoRota: ag.codigoRota,
                    } as any)
                  : null,
                // ordens: [] // Ordens não vêm nesta DTO, buscar no modal se necessário
              } as any, // Cast para AgendamentoResponseDTO pode ser necessário
            };
          });
        transformedAgendamentos.sort(
          (a, b) =>
            new Date(a.dataEntrada).getTime() -
            new Date(b.dataEntrada).getTime(),
        );
        setAgendamentosEspera(transformedAgendamentos);
      } catch (error: any) {
        // Tratamento de erro 404 unificado
        if (error.response && error.response.status === 404) {
          // Verifica qual request deu 404 ou trata genericamente
          if (error.config.url.includes("/Agendamento/agendamentosEsperando")) {
            setAgendamentosEspera([]); // Limpa apenas agendamentos
          } else if (
            error.config.url.includes("/Locais/listar-locais-por-tipo-operacao")
          ) {
            // Pode limpar locais específicos ou tratar de outra forma
            console.warn(
              "Locais não encontrados para a operação:",
              tipoOperacaoFiltro,
            );
            setLocaisCarga([]); // Exemplo: limpa locais de carga/descarga
          } else {
            setAgendamentosEspera([]); // Assume 404 nos agendamentos como padrão
          }
        } else {
          const errorMessage =
            error.response?.data?.message ||
            error.message ||
            "Erro ao buscar dados.";
          setAlertState({
            open: true,
            message: errorMessage,
            severity: "error",
          });
          // Limpa estados em caso de erro grave para evitar dados inconsistentes
          setLocaisCarga([]);
          setAgendamentosEspera([]);
          setOpcoesFiltroLocalEspera([]);
          setListaTransportadoras([]);
        }
      } finally {
        setLoading(false);
      }
    },
    [siteID, tipoOperacaoFiltro],
  );

  useEffect(() => {
    fetchBackendData(true);
    const timer = setInterval(() => {
      setForceUpdate({}); // Força re-render para atualizar tempos de espera
    }, 1000); // Atualiza a cada segundo
    // Adiciona um timer para buscar dados do backend periodicamente
    const backendUpdateTimer = setInterval(() => {
      fetchBackendData(); // Busca dados sem mostrar loading a cada 30s
    }, 30000); // 30 segundos

    return () => {
      clearInterval(timer);
      clearInterval(backendUpdateTimer);
    };
  }, [fetchBackendData]); // A dependência principal é o fetchBackendData

  // Re-busca os dados quando o tipo de operação muda
  useEffect(() => {
    fetchBackendData(true); // Mostra loading ao mudar tipo
  }, [fetchBackendData, tipoOperacaoFiltro]); // Removido fetchBackendData daqui para evitar loop

  const locaisFiltrados = locaisCarga; // O filtro já é feito na busca do backend

  const veiculosFiltrados = agendamentosEspera
    .filter(
      (vehicle) =>
        !filtroIdcLocalEsperaSelecionado ||
        (vehicle.originalAgendamento.idcLocal !== undefined &&
          vehicle.originalAgendamento.idcLocal !== null &&
          vehicle.originalAgendamento.idcLocal.toString() ===
            filtroIdcLocalEsperaSelecionado),
    )
    .filter(
      (vehicle) =>
        !filtroTransportadoraId ||
        vehicle.originalAgendamento.idcTransportadora?.toString() ===
          filtroTransportadoraId,
    );

  const atualizarDados = async () => {
    setLocalSelecionado(null);
    setAgendamentoSelecionado(null);
    await fetchBackendData(true); // Mostra loading ao atualizar manualmente
    setAlertState({
      open: true,
      message: "Dados atualizados!",
      severity: "success",
    });
  };

  const limparSelecao = () => {
    setLocalSelecionado(null);
    setAgendamentoSelecionado(null);
    setFiltroIdcLocalEsperaSelecionado("");
    setFiltroTransportadoraId("");
    setPage(0);
    setAlertState({
      open: true,
      message: "Seleções e filtros limpos.",
      severity: "info",
    });
  };

  const executarAssociacao = async (
    agendamento?: VeiculoEspera,
    local?: LocalPatio,
  ) => {
    const agendamentoParaUsar = agendamento || agendamentoSelecionado;
    const localParaUsar = local || localSelecionado;

    if (!localParaUsar || !agendamentoParaUsar) {
      setAlertState({
        open: true,
        message:
          "Selecione um local de carga/descarga e um agendamento para associar!",
        severity: "warning",
      });
      return;
    }

    if (!agendamentoParaUsar.liberadoParaDoca) {
      setAlertState({
        open: true,
        message: `Este agendamento não está liberado para a doca. Próximo local: ${
          agendamentoParaUsar.proximoLocal || "Aguardando liberação"
        }`,
        severity: "error",
      });
      return;
    }

    if (
      localParaUsar.quantidadeAtualVeiculo >= localParaUsar.quantidadeMaxVeiculo
    ) {
      setAlertState({
        open: true,
        message: "Local selecionado está lotado!",
        severity: "error",
      });
      return;
    }

    setLoading(true);
    try {
      // ETAPA 1: Associa o veículo ao local, mudando seu estado para "Aguardando" na doca.
      await api.post(`/local-servico/${agendamentoParaUsar.idcAgendamento}/associar-local`, {
        IdcLocal: localParaUsar.id,
      });

      // ETAPA 2: Inicia o atendimento, mudando seu estado para "Em Atendimento".
      await api.post(`/local-servico/${agendamentoParaUsar.idcAgendamento}/iniciar-atendimento`);
      
      setAlertState({
        open: true,
        message: `Veículo ${agendamentoParaUsar.placa} chamado para o local ${localParaUsar.nome} e atendimento iniciado!`,
        severity: "success",
      });

      setLocalSelecionado(null);
      setAgendamentoSelecionado(null);
      await fetchBackendData(false); 
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.error || // O backend agora retorna 'error' no objeto
        error.response?.data?.message ||
        error.message ||
        "Erro ao chamar veículo.";
      setAlertState({ open: true, message: errorMessage, severity: "error" });
      
      // Se der erro, é bom atualizar os dados para refletir o estado real
      await fetchBackendData(false);
    } finally {
      setLoading(false);
    }
  };

  const handleSelecionarAgendamento = (agendamento: VeiculoEspera) => {
    setAgendamentoSelecionado(agendamento);
  };

  // Abre o modal de detalhes, buscando informações completas do agendamento
  const handleAbrirDetalhesAgendamento = async (agendamento: VeiculoEspera) => {
    // Usa o 'originalAgendamento' que já veio da lista, ou busca se precisar de mais dados
    // Para calcular peso/volume, PRECISAMOS buscar as ordens
    setAgendamentoSelecionado(agendamento); // Define o agendamento selecionado PRIMEIRO
    setIsDetailsModalOpen(true); // Abre o modal

    // O modal agora buscará os detalhes das ordens (e checklists) internamente
    // Se a API de lista já trouxesse tudo, não precisaria buscar de novo aqui.
  };

  const fetchAgendamentosForModal = async (idcLocal: number) => {
    setModalLoading(true);
    try {
      const response = await api.get<AgendamentoResponseDTO[]>(`/Agendamento`, {
        params: {
          idcLocal: idcLocal,
          idcSite: siteID,
          includes: "veiculo,motorista", // Inclui o necessário para o modal
        },
      });
      setModalAgendamentos(response.data || []);
    } catch (error: any) {
      if (error.response && error.response.status === 404) {
        setModalAgendamentos([]);
      } else {
        console.error("Erro ao buscar agendamentos para o modal:", error);
        const errorMessage =
          error.response?.data?.message ||
          error.message ||
          "Erro ao buscar agendamentos do local.";
        setAlertState({ open: true, message: errorMessage, severity: "error" });
        setModalAgendamentos([]);
      }
    } finally {
      setModalLoading(false);
    }
  };

  const handleOpenModal = (local: LocalPatio) => {
    setModalLocalData(local);
    fetchAgendamentosForModal(local.id); // Busca os agendamentos ATIVOS no local
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setModalLocalData(null);
    setModalAgendamentos([]);
  };

  // Registra a saída de um veículo que está DENTRO da doca (chamado pelo modal de doca)
 const handleRegistrarSaida = async (idcAgendamento: number) => {
    if (!modalLocalData) return;
    setModalLoading(true);
    try {
      // Ação alterada para finalizar o serviço de box.
      // O corpo da requisição é um objeto vazio `{}`, conforme o backend espera.
      await api.post(`/local-servico/${idcAgendamento}/executar-box`, {});
      
      setAlertState({
        open: true,
        message: "Atendimento finalizado com sucesso!",
        severity: "success",
      });

      // Atualiza os dados da tela principal e do modal.
      await fetchBackendData(false);
      await fetchAgendamentosForModal(modalLocalData.id);

      // Verifica se o local ficou vazio para fechar o modal.
      try {
        const checkResponse = await api.get<AgendamentoResponseDTO[]>(
          `/Agendamento?idcSite=${siteID}&idcLocal=${modalLocalData.id}`,
        );
        if (!checkResponse.data || checkResponse.data.length === 0) {
          handleCloseModal();
        }
      } catch (checkError: any) {
        if (checkError.response && checkError.response.status === 404) {
          handleCloseModal(); // Fecha se o local está vazio.
        }
      }
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.error ||
        error.response?.data?.message ||
        "Erro ao finalizar atendimento.";
      setAlertState({ open: true, message: errorMessage, severity: "error" });
    } finally {
      setModalLoading(false);
    }
  };

  // Handler para duplo clique no card do LOCAL (doca)
  const handleDoubleClickLocal = async (local: LocalPatio) => {
    // Se a doca TEM veículos (ocupada)
    if (local.quantidadeAtualVeiculo > 0) {
      try {
        // Busca os agendamentos ATIVOS NESTA DOCA
        const response = await api.get<AgendamentoResponseDTO[]>(
          `/Agendamento`,
          {
            params: {
              idcSite: siteID,
              idcLocal: local.id,
              includes: "motorista,veiculo", // Inclui o necessário
            },
          },
        );

        // Se encontrou agendamentos na doca
        if (response.data && response.data.length > 0) {
          // Pega o agendamento mais antigo NA DOCA para oferecer saída rápida
          const agendamentoNaDoca = response.data.sort(
            (a, b) =>
              new Date(a.dataInicioAtendimento ?? a.data).getTime() -
              new Date(b.dataInicioAtendimento ?? b.data).getTime(),
          )[0];

          // Pega o agendamento mais antigo NA ESPERA para oferecer chamada
          const proximoDaFila = veiculosFiltrados.find(
            (v) => v.liberadoParaDoca,
          ); // Pega o primeiro liberado da lista já ordenada

          setAgendamentoParaSaida(agendamentoNaDoca); // Define quem vai sair
          setLocalParaSaida(local); // Define de onde vai sair
          setProximoAgendamentoDisponivel(proximoDaFila || null); // Define quem pode entrar (se houver)
          setChamarProximoAgendamento(false); // Checkbox desmarcado por padrão
          setConfirmExitDialogOpen(true); // Abre o diálogo de confirmação/chamada
        } else {
          // Se a API disse que tinha veículo mas não encontrou nenhum (inconsistência?), abre o modal normal
          handleOpenModal(local);
        }
      } catch (error: any) {
        // Se deu 404 ao buscar agendamentos na doca (inconsistência?), abre o modal normal
        if (error.response && error.response.status === 404) {
          handleOpenModal(local);
        } else {
          console.error(
            "Erro ao verificar agendamentos do local para saída rápida:",
            error,
          );
          setAlertState({
            open: true,
            message: "Erro ao verificar agendamentos do local.",
            severity: "error",
          });
        }
      }
    }
    // Se a doca está livre, não faz nada com duplo clique (poderia chamar o próximo, mas o botão já faz isso)
  };

  // Confirma a SAÍDA RÁPIDA e opcionalmente CHAMA O PRÓXIMO
  const confirmarSaidaRapida = async () => {
    if (!agendamentoParaSaida || !localParaSaida) return;

    setLoading(true);
    let atendimentoFinalizado = false;
    try {
      // Finaliza o atendimento do veículo atual.
      await api.post(
        `/local-servico/${agendamentoParaSaida.idcAgendamento}/executar-box`, 
        {}
      );
      atendimentoFinalizado = true;

      setAlertState({
        open: true,
        message: "Atendimento finalizado com sucesso!",
        severity: "success",
      });
      setConfirmExitDialogOpen(false); 

      // Se a opção foi marcada, chama o próximo veículo para a doca que acabou de vagar.
      if (chamarProximoAgendamento && proximoAgendamentoDisponivel) {
        await executarAssociacao(proximoAgendamentoDisponivel, localParaSaida);
      } else {
        // Se não, apenas atualiza os dados.
        await fetchBackendData();
      }

      // Limpa os estados do diálogo.
      setAgendamentoParaSaida(null);
      setLocalParaSaida(null);
      setChamarProximoAgendamento(false);
      setProximoAgendamentoDisponivel(null);
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.error ||
        error.response?.data?.message ||
        (atendimentoFinalizado
          ? "Erro ao chamar próximo veículo."
          : "Erro ao finalizar atendimento.");
      setAlertState({ open: true, message: errorMessage, severity: "error" });
      
      // Mesmo com erro, atualiza os dados para garantir que a tela reflita o estado real.
      await fetchBackendData();
    } finally {
      setLoading(false);
    }
  };

  const calculateWaitingTime = (
    dataEntrada: string,
  ): { diffMs: number; timeString: string } => {
    const entradaTime = new Date(dataEntrada).getTime();
    const agora = new Date().getTime();
    let diffMs = Math.max(0, agora - entradaTime);
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    diffMs -= hours * (1000 * 60 * 60);
    const minutes = Math.floor(diffMs / (1000 * 60));
    diffMs -= minutes * (1000 * 60);
    const seconds = Math.floor(diffMs / 1000);
    return {
      diffMs: agora - entradaTime,
      timeString: `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
        2,
        "0",
      )}:${String(seconds).padStart(2, "0")}`,
    };
  };

  const getWaitingTimeColor = (
    diffMs: number,
  ): "success" | "warning" | "error" | "primary" => {
    if (diffMs < 0) return "primary"; // Shouldn't happen
    if (diffMs < WAITING_TIME_TOLERANCE_MS / 2) {
      // Less than 30 mins
      return "success";
    } else if (diffMs < WAITING_TIME_TOLERANCE_MS) {
      // Between 30 and 60 mins
      return "warning";
    } else {
      // Over 60 mins
      return "error";
    }
  };

  // Renderiza o Card de um Local (Doca)
  const renderLocalCard = (local: LocalPatio) => {
    const isSelected = localSelecionado?.id === local.id;
    const isDisponivel =
      local.quantidadeAtualVeiculo < local.quantidadeMaxVeiculo;

    const wms = wmsPorDoca.get(local.id) ?? [];
    const concluidosWms = wms.filter((agendamento) => agendamento.concluido).length;
    const destaqueWms = concluidosWms > 0;
    const rotuloWms =
      concluidosWms === wms.length
        ? "WMS concluído"
        : destaqueWms
          ? `WMS ${concluidosWms}/${wms.length} concluídos`
          : "WMS pendente";
    const detalheWms = wms
      .map((agendamento) => {
        const situacao =
          agendamento.mensagem ??
          [agendamento.situacaoAgendamento, agendamento.situacaoExecucao]
            .filter(Boolean)
            .join(" · ");
        return `Agendamento ${agendamento.idcAgendamento}: ${situacao}`;
      })
      .join("\n");

    return (
      <Card
        key={local.id}
        elevation={isSelected ? 6 : 2} // Mais elevação se selecionado
        onClick={() => {
          // Só permite selecionar se estiver disponível
          if (isDisponivel) {
            setLocalSelecionado(local);
          } else {
            // Se clicar num ocupado, pode abrir o modal de detalhes
            handleOpenModal(local);
            // Ou mostrar um alerta
            // setAlertState({ open: true, message: "Este local está ocupado.", severity: "info" });
          }
        }}
        onDoubleClick={() => handleDoubleClickLocal(local)}
        sx={{
          width: "100%",
          minHeight: "120px", // Altura mínima
          height: "100%", // Ocupa a altura da célula do grid
          cursor: "pointer", // Cursor sempre pointer para indicar clicável
          backgroundColor: isDisponivel
            ? isSelected
              ? "#dcedc8"
              : "#e8f5e9"
            : isSelected
              ? "#eeeeee"
              : "#f5f5f5", // Verde se disponível, cinza se ocupado
          border: isSelected
            ? `3px solid ${theme.palette.primary.main}`
            : destaqueWms
              ? `3px solid ${theme.palette.success.main}`
              : `1px solid ${theme.palette.divider}`,
          // O WMS terminou: a doca pulsa até o veículo sair.
          "@keyframes pulsoWms": {
            "0%, 100%": { boxShadow: `0 0 0 0 ${alpha(theme.palette.success.main, 0.6)}` },
            "50%": { boxShadow: `0 0 0 6px ${alpha(theme.palette.success.main, 0)}` },
          },
          animation: destaqueWms ? "pulsoWms 1.6s ease-in-out infinite" : undefined,
          transition: "all 0.2s ease-in-out",
          "&:hover": {
            transform: "translateY(-2px)",
            boxShadow: theme.shadows[4],
            borderColor: isSelected
              ? theme.palette.primary.dark
              : theme.palette.grey[400],
          },
          position: "relative",
          borderRadius: "8px",
          display: "flex",
          flexDirection: "column",
          opacity: isDisponivel || destaqueWms ? 1 : 0.8, // Levemente opaco se ocupado
        }}
      >
        <CardContent
          sx={{
            p: 1,
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            pb: "8px !important",
          }}
        >
          {/* Informações Principais */}
          <Box sx={{ mb: 1 }}>
            <Typography
              variant="h6"
              sx={{
                fontWeight: "bold",
                fontSize: "0.95rem", // Tamanho ajustado
                color: isDisponivel
                  ? theme.palette.success.dark
                  : theme.palette.text.disabled,
                mb: 0.25,
                lineHeight: 1.1,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
              title={local.nome}
            >
              {local.nome}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: "text.secondary",
                fontSize: "0.7rem",
                overflow: "hidden",
                textOverflow: "ellipsis",
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                lineHeight: 1.2,
                minHeight: "1.68rem", // Garante altura mínima para 2 linhas
              }}
              title={local.localDescricao}
            >
              {local.localDescricao || "-"}
            </Typography>
          </Box>

          {/* Contador de Veículos */}
          <Chip
            label={`${local.quantidadeAtualVeiculo}/${local.quantidadeMaxVeiculo}`}
            size="small"
            sx={{
              position: "absolute",
              top: 6,
              right: 8,
              fontSize: "0.7rem",
              height: "20px",
              bgcolor: "rgba(0,0,0,0.06)",
            }}
          />

          {/* Chips de Status e Botão Ver */}
          <Box
            sx={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              mt: "auto",
            }}
          >
            <Box
              sx={{
                display: "flex",
                gap: 0.5,
                flexWrap: "wrap",
                alignItems: "center",
              }}
            >
              {/*<Chip label={local.tipoLocalNome} size="small" color={local.idcTipoLocal === 1 ? "error" : "success"} sx={{ fontSize: '0.65rem', height: '18px' }} />*/}
              <Chip
                label={isDisponivel ? "LIVRE" : "OCUPADO"}
                size="small"
                color={isDisponivel ? "success" : "default"}
                sx={{ fontSize: "0.65rem", fontWeight: "bold", height: "18px" }}
              />
              {wms.length > 0 && (
                <Chip
                  label={rotuloWms}
                  title={detalheWms}
                  size="small"
                  color={destaqueWms ? "success" : "default"}
                  variant={destaqueWms ? "filled" : "outlined"}
                  sx={{ fontSize: "0.65rem", fontWeight: "bold", height: "18px" }}
                />
              )}
            </Box>
            {local.quantidadeAtualVeiculo > 0 && ( // Mostra botão só se tiver veículo
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenModal(local);
                }}
                sx={{
                  p: 0.25,
                  bgcolor: "rgba(0, 0, 0, 0.04)",
                  "&:hover": { bgcolor: "rgba(0, 0, 0, 0.08)" },
                }}
                title="Ver Agendamentos Ativos"
              >
                <VisibilityIcon sx={{ fontSize: "1rem" }} />
              </IconButton>
            )}
          </Box>
        </CardContent>
      </Card>
    );
  };

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        overflow: "hidden",
        flexDirection: "row",
      }}
    >
      <Navbar />
      <Box
        component="div"
        sx={{
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <PageHeader title="Gerenciamento de Pátio" />
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            gap: { xs: 1, sm: 2, md: 2 },
            pt: 1,
            pb: { xs: 1, sm: 2, md: 2 },
            px: { xs: 1, sm: 2, md: 2.5 },
            overflow: "hidden",
          }}
        >
          {/* Coluna Esquerda: Locais */}
          <StyledPaper
            sx={{
              flexBasis: { xs: "100%", md: "60%" },
              flexGrow: 1,
              flexShrink: 1,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              margin: 0,
            }}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 2,
                flexShrink: 0,
              }}
            >
              <Typography
                variant="h4"
                sx={{
                  fontWeight: "bold",
                  fontSize: { xs: "1.5rem", sm: "1.7rem", md: "1.8rem" },
                  color: "#333",
                }}
              >
                📍{" "}
                {tipoOperacaoFiltro === 1
                  ? "Locais de Descarga"
                  : "Locais de Carga"}
              </Typography>
              <Box sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
                <Button
                  variant="contained"
                  size="medium"
                  startIcon={<RefreshIcon />}
                  onClick={atualizarDados}
                  disabled={loading}
                  sx={{
                    minHeight: { xs: 40, md: 48 },
                    fontSize: { xs: "0.85rem", md: "0.95rem" },
                    flexShrink: 0,
                  }}
                >
                  Atualizar
                </Button>
                <Button
                  variant="outlined"
                  size="medium"
                  color="secondary"
                  startIcon={<ClearIcon />}
                  onClick={limparSelecao}
                  sx={{
                    minHeight: { xs: 40, md: 48 },
                    fontSize: { xs: "0.85rem", md: "0.95rem" },
                    flexShrink: 0,
                  }}
                >
                  Limpar
                </Button>
              </Box>
            </Box>
            {(situacaoWms?.situacao === SituacaoRespostaWms.Falha ||
              situacaoWms?.situacao === SituacaoRespostaWms.CredencialRecusada) && (
              <Alert severity="warning" sx={{ mb: 1, py: 0, flexShrink: 0 }}>
                Situação do WMS indisponível: {situacaoWms.mensagem}
              </Alert>
            )}
            {loading && locaisFiltrados.length === 0 ? (
              <Box
                sx={{
                  flexGrow: 1,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <CircularProgress />
              </Box>
            ) : (
              <Box
                sx={{
                  flexGrow: 1,
                  overflowY: "auto",
                  pr: 0.5,
                  pl: 0.5,
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "repeat(auto-fill, minmax(140px, 1fr))",
                    sm: "repeat(auto-fill, minmax(150px, 1fr))",
                    md: "repeat(auto-fill, minmax(160px, 1fr))",
                  },
                  gap: 1.5,
                  alignContent:
                    "start" /* gridAutoRows: "120px" -> Removido para altura dinâmica */,
                }}
              >
                {locaisFiltrados.map(renderLocalCard)}
              </Box>
            )}
            {localSelecionado && (
              <Box
                sx={{
                  mt: 2,
                  p: 1.5,
                  backgroundColor: "#e3f2fd",
                  borderRadius: 2,
                  border: "2px solid #1976d2",
                  flexShrink: 0,
                }}
              >
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: "bold",
                    fontSize: "1.1rem",
                    color: "#1565c0",
                  }}
                >
                  🎯 Local Selecionado: {localSelecionado.nome}
                </Typography>
                <Typography
                  variant="body1"
                  color="text.secondary"
                  sx={{ fontSize: "0.95rem" }}
                >
                  {localSelecionado.localDescricao} •{" "}
                  {localSelecionado.tipoLocalNome}
                </Typography>
              </Box>
            )}
          </StyledPaper>

          {/* Coluna Direita: Agendamentos em Espera */}
          <StyledPaper
            sx={{
              flexBasis: { xs: "100%", md: "40%" },
              flexGrow: 1,
              flexShrink: 1,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              margin: 0,
            }}
          >
            <Box sx={{ mb: 2, flexShrink: 0 }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 2,
                }}
              >
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: "bold",
                    fontSize: { xs: "1.5rem", sm: "1.7rem", md: "1.8rem" },
                    color: "#333",
                  }}
                >
                  🚛 Agend. Espera
                </Typography>
                <Box sx={{ display: "flex", gap: 1 }}>
                  <Button
                    variant={
                      tipoOperacaoFiltro === 1 ? "contained" : "outlined"
                    }
                    size="small"
                    onClick={() => setTipoOperacaoFiltro(1)}
                    color="error"
                    sx={{ minWidth: 80, fontSize: "0.8rem" }}
                  >
                    Descarga
                  </Button>
                  <Button
                    variant={
                      tipoOperacaoFiltro === 2 ? "contained" : "outlined"
                    }
                    size="small"
                    onClick={() => setTipoOperacaoFiltro(2)}
                    color="success"
                    sx={{ minWidth: 80, fontSize: "0.8rem" }}
                  >
                    Carga
                  </Button>
                </Box>
              </Box>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", sm: "row" },
                  gap: 1.5,
                }}
              >
                <FormControl size="small" fullWidth sx={{ flex: 1 }}>
                  <InputLabel sx={{ fontSize: "0.875rem" }}>
                    Transportadora
                  </InputLabel>
                  <Select
                    value={filtroTransportadoraId}
                    label="Transportadora"
                    onChange={(e) => {
                      setFiltroTransportadoraId(e.target.value);
                      setPage(0);
                    }}
                    sx={{ fontSize: "0.875rem", minHeight: 40 }}
                  >
                    <MenuItem value="" sx={{ fontSize: "0.875rem" }}>
                      Todas
                    </MenuItem>
                    {listaTransportadoras.map((transportadora) => (
                      <MenuItem
                        key={transportadora.idcTransportadora}
                        value={String(transportadora.idcTransportadora)}
                        sx={{ fontSize: "0.875rem" }}
                      >
                        {transportadora.nomeTransportadora}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <FormControl size="small" fullWidth sx={{ flex: 1 }}>
                  <InputLabel sx={{ fontSize: "0.875rem" }}>
                    Local de Espera
                  </InputLabel>
                  <Select
                    value={filtroIdcLocalEsperaSelecionado}
                    label="Local de Espera"
                    onChange={(e) => {
                      setFiltroIdcLocalEsperaSelecionado(e.target.value);
                      setPage(0);
                    }}
                    sx={{ fontSize: "0.875rem", minHeight: 40 }}
                  >
                    <MenuItem value="" sx={{ fontSize: "0.875rem" }}>
                      Todos
                    </MenuItem>
                    {opcoesFiltroLocalEspera.map((local) => (
                      <MenuItem
                        key={local.id}
                        value={String(local.id)}
                        sx={{ fontSize: "0.875rem" }}
                      >
                        {local.nome}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
            </Box>
            {loading && veiculosFiltrados.length === 0 ? (
              <Box
                sx={{
                  flexGrow: 1,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <CircularProgress />
              </Box>
            ) : (
              <Box
                sx={{
                  flexGrow: 1,
                  display: "flex",
                  flexDirection: "column",
                  overflow: "hidden",
                }}
              >
                <TableContainer sx={{ flexGrow: 1, overflowY: "auto" }}>
                  <Table stickyHeader size="small">
                    <TableHead>
                      <TableRow sx={{ "& th": { backgroundColor: "#f5f5f5" } }}>
                        <TableCell
                          sx={{
                            fontWeight: "bold",
                            fontSize: "0.8rem",
                            py: 0.5,
                          }}
                        >
                          Placa
                        </TableCell>
                        <TableCell
                          sx={{
                            fontWeight: "bold",
                            fontSize: "0.8rem",
                            py: 0.5,
                          }}
                        >
                          Motorista
                        </TableCell>
                        <TableCell
                          sx={{
                            fontWeight: "bold",
                            fontSize: "0.8rem",
                            py: 0.5,
                          }}
                        >
                          Fluxo
                        </TableCell>
                        <TableCell
                          sx={{
                            fontWeight: "bold",
                            fontSize: "0.8rem",
                            py: 0.5,
                          }}
                        >
                          Status
                        </TableCell>
                        <TableCell
                          sx={{
                            fontWeight: "bold",
                            fontSize: "0.8rem",
                            py: 0.5,
                          }}
                        >
                          Espera
                        </TableCell>
                        <TableCell
                          sx={{
                            fontWeight: "bold",
                            fontSize: "0.8rem",
                            py: 0.5,
                          }}
                        >
                          Entrada
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {veiculosFiltrados
                        .slice(
                          page * rowsPerPage,
                          page * rowsPerPage + rowsPerPage,
                        )
                        .map((veiculo) => {
                          const { diffMs, timeString } = calculateWaitingTime(
                            veiculo.dataEntrada,
                          );
                          const waitingColor = getWaitingTimeColor(diffMs);
                          return (
                            <TableRow
                              key={veiculo.idcAgendamento}
                              hover
                              onClick={() =>
                                handleSelecionarAgendamento(veiculo)
                              }
                              onDoubleClick={() =>
                                handleAbrirDetalhesAgendamento(veiculo)
                              }
                              selected={
                                agendamentoSelecionado?.idcAgendamento ===
                                veiculo.idcAgendamento
                              }
                              sx={{
                                cursor: "pointer",
                                backgroundColor: !veiculo.liberadoParaDoca
                                  ? "#ffebee"
                                  : agendamentoSelecionado?.idcAgendamento ===
                                      veiculo.idcAgendamento
                                    ? "action.selected"
                                    : "inherit",
                                "& td, & th": { fontSize: "0.8rem", py: 0.5 },
                                opacity: !veiculo.liberadoParaDoca ? 0.7 : 1,
                              }}
                            >
                              <TableCell sx={{ fontWeight: "bold" }}>
                                {veiculo.placa}
                                {!veiculo.liberadoParaDoca && (
                                  <Chip
                                    label="🚫"
                                    size="small"
                                    color="error"
                                    sx={{
                                      ml: 1,
                                      height: 16,
                                      fontSize: "0.6rem",
                                    }}
                                  />
                                )}
                              </TableCell>
                              <TableCell>{veiculo.motorista}</TableCell>
                              <TableCell>
                                <Chip
                                  label={veiculo.nomeFluxoOperacao || "N/A"}
                                  size="small"
                                  variant="outlined"
                                  sx={{ fontSize: "0.7rem", maxWidth: 100 }}
                                />
                              </TableCell>
                              <TableCell>
                                <Chip
                                  label={
                                    veiculo.liberadoParaDoca
                                      ? "Liberado"
                                      : veiculo.proximoLocal || "Bloqueado"
                                  }
                                  size="small"
                                  color={
                                    veiculo.liberadoParaDoca
                                      ? "success"
                                      : "error"
                                  }
                                  variant="filled"
                                  sx={{ fontSize: "0.7rem" }}
                                />
                              </TableCell>
                              <TableCell>
                                <Chip
                                  label={timeString}
                                  size="small"
                                  color={waitingColor}
                                  variant="filled"
                                  sx={{
                                    fontSize: "0.75rem",
                                    fontWeight: "bold",
                                  }}
                                />
                              </TableCell>
                              <TableCell>
                                {new Date(
                                  veiculo.dataEntrada,
                                ).toLocaleTimeString("pt-BR", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                    </TableBody>
                  </Table>
                </TableContainer>
                <Box
                  sx={{
                    borderTop: "1px solid #e0e0e0",
                    backgroundColor: "white",
                    flexShrink: 0,
                  }}
                >
                  <Table>
                    <TableFooter>
                      <TableRow>
                        <TablePagination
                          rowsPerPageOptions={[]}
                          component="div"
                          count={veiculosFiltrados.length}
                          rowsPerPage={rowsPerPage}
                          page={page}
                          onPageChange={(_, newPage) => setPage(newPage)}
                          labelDisplayedRows={({ from, to, count }) =>
                            `${from}–${to} de ${count}`
                          }
                          sx={{
                            "& .MuiTablePagination-toolbar": {
                              minHeight: "36px !important",
                              padding: "0 4px !important",
                              gap: 0.5,
                            },
                            "& .MuiTablePagination-displayedRows": {
                              margin: "0 4px",
                              fontSize: "0.75rem",
                            },
                            "& .MuiTablePagination-actions > button": {
                              padding: "2px",
                            },
                          }}
                        />
                      </TableRow>
                    </TableFooter>
                  </Table>
                </Box>
              </Box>
            )}
            <Box
              sx={{
                mt: 2,
                display: "flex",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <Button
                variant="contained"
                color="primary"
                size="medium"
                startIcon={<LinkIcon />}
                onClick={() => executarAssociacao()}
                disabled={
                  !localSelecionado ||
                  !agendamentoSelecionado ||
                  loading ||
                  !agendamentoSelecionado?.liberadoParaDoca
                }
                sx={{
                  minHeight: 48,
                  fontSize: "0.95rem",
                  px: 2.5,
                  width: "auto",
                }}
              >
                Chamar Veículo
              </Button>
            </Box>
          </StyledPaper>
        </Box>{" "}
        {/* Fim Main */}
      </Box>{" "}
      {/* Fim Box Pai */}
      {/* Snackbar, Modal de Doca, Diálogo de Confirmação e Modal de Detalhes */}
      <Snackbar
        open={alertState.open}
        autoHideDuration={5000}
        onClose={() => setAlertState({ ...alertState, open: false })}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        sx={{ zIndex: 1400 }}
      >
        <Alert
          onClose={() => setAlertState({ ...alertState, open: false })}
          severity={alertState.severity}
          variant="filled"
          sx={{
            width: "100%",
            fontSize: "1rem",
            "& .MuiAlert-message": { fontSize: "1rem" },
          }}
        >
          {alertState.message}
        </Alert>
      </Snackbar>
      <Modal
        isOpen={isModalOpen}
        centered
        size="lg"
        backdrop={true}
        fade={true}
      >
        <HeaderModal toggle={handleCloseModal}>
          <Typography variant="h6" component="span">
            Agendamentos em: {modalLocalData?.nome || "Local"}
          </Typography>
        </HeaderModal>
        <BodyModal>
          {modalLoading ? (
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              minHeight="100px"
            >
              <CircularProgress />
            </Box>
          ) : modalAgendamentos.length === 0 ? (
            <Typography sx={{ mt: 2, textAlign: "center" }}>
              Nenhum agendamento ativo neste local.
            </Typography>
          ) : (
            <List dense>
              {modalAgendamentos.map((ag, index) => (
                <React.Fragment key={ag.idcAgendamento}>
                  <ListItem
                    secondaryAction={
                      <Button
                        variant="contained"
                        color="error"
                        size="small"
                        startIcon={<ExitToAppIcon />}
                        onClick={() => handleRegistrarSaida(ag.idcAgendamento)}
                        disabled={modalLoading}
                      >
                        Registrar Saída
                      </Button>
                    }
                    sx={{ paddingRight: "150px" }}
                  >
                    <ListItemText
                      primary={`Placa: ${ag.veiculo?.placaVeiculo || "N/A"}`}
                      secondary={
                        <>
                          <Typography
                            component="span"
                            variant="body2"
                            color="text.primary"
                          >
                            Motorista: {ag.motorista?.nomeMotorista || "N/A"}
                          </Typography>
                          <br />
                          Entrada no Local:{" "}
                          {new Date(
                            ag.dataInicioAtendimento ?? new Date(),
                          ).toLocaleString("pt-BR")}
                          <br />
                          Cód. Agend.: {ag.codigoAgendamento}
                        </>
                      }
                    />
                  </ListItem>
                  {index < modalAgendamentos.length - 1 && (
                    <Divider variant="middle" />
                  )}
                </React.Fragment>
              ))}
            </List>
          )}
        </BodyModal>
        <FooterModal>
          <Button variant="outlined" onClick={handleCloseModal}>
            Fechar
          </Button>
        </FooterModal>
      </Modal>
      <Dialog
        open={confirmExitDialogOpen}
        onClose={() => setConfirmExitDialogOpen(false)}
        aria-labelledby="confirm-exit-dialog-title"
        aria-describedby="confirm-exit-dialog-description"
      >
        <DialogTitle id="confirm-exit-dialog-title">
          Confirmar Saída Rápida
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="confirm-exit-dialog-description">
            Deseja registrar a saída do veículo{" "}
            <strong>{agendamentoParaSaida?.veiculo?.placaVeiculo}</strong> do
            local <strong>{localParaSaida?.nome}</strong>?<br />
            <br />
            <strong>Motorista:</strong>{" "}
            {agendamentoParaSaida?.motorista?.nomeMotorista || "N/A"}
            <br />
            <strong>Código do Agendamento:</strong>{" "}
            {agendamentoParaSaida?.codigoAgendamento}
            <br />
            <strong>Entrada no Local:</strong>{" "}
            {agendamentoParaSaida
              ? new Date(
                  agendamentoParaSaida.dataInicioAtendimento ??
                    agendamentoParaSaida.data,
                ).toLocaleString("pt-BR")
              : ""}
          </DialogContentText>
          {proximoAgendamentoDisponivel && (
            <Box
              sx={{ mt: 2, p: 1, border: "1px dashed grey", borderRadius: 1 }}
            >
              <FormControlLabel
                control={
                  <Checkbox
                    checked={chamarProximoAgendamento}
                    onChange={(e) =>
                      setChamarProximoAgendamento(e.target.checked)
                    }
                    color="primary"
                  />
                }
                label="Chamar próximo agendamento liberado após a saída"
              />
              <Box sx={{ ml: 4, mt: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  <strong>Próximo na fila:</strong>
                  <br />
                  Placa: {proximoAgendamentoDisponivel.placa}
                  <br />
                  Motorista: {proximoAgendamentoDisponivel.motorista}
                  <br />
                  Código:{" "}
                  {
                    proximoAgendamentoDisponivel.originalAgendamento
                      .codigoAgendamento
                  }
                  <br />
                  Tempo de Espera:{" "}
                  {
                    calculateWaitingTime(
                      proximoAgendamentoDisponivel.dataEntrada,
                    ).timeString
                  }
                </Typography>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setConfirmExitDialogOpen(false)}
            color="secondary"
          >
            Cancelar
          </Button>
          <Button
            onClick={() => {
              setConfirmExitDialogOpen(false);
              handleOpenModal(localParaSaida!);
            }}
            color="primary"
          >
            Ver Todos no Local
          </Button>
          <Button
            onClick={confirmarSaidaRapida}
            color="error"
            variant="contained"
            autoFocus
            disabled={loading}
          >
            Confirmar Saída
          </Button>
        </DialogActions>
      </Dialog>
      <DetalhesAgendamentoModal
        open={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        agendamento={agendamentoSelecionado}
      />
    </div> // Fim div root
  );
};

export default GerenciamentoPatio;
