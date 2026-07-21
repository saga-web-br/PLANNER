/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect, useCallback, useMemo } from "react";
import Navbar from "../../../components/Navbar/Navbar";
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
  TablePagination,
  TableFooter,
  List,
  ListItem,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import {
  Refresh as RefreshIcon,
  Build as BuildIcon,
  PlayArrow as PlayArrowIcon,
} from "@mui/icons-material";

import StyledPaper from "../../../components/StyledPaper";
import api from "../../../services/api";
import { AgendamentoResponseDTO } from "../../../interfaces/agendamento";
import { PageHeader } from "../../../components/PageHeader";

// Importar componentes de serviços
import PesagemComponent from "./componentes/pesagem/PesagemComponent";
import ChecklistComponent from "./componentes/checklist/ChecklistComponent";

// Constantes
const TIPO_OPERACAO_SERVICOS = 3;
const SITUACAO_EM_EXECUCAO = 5;
const INTERVALO_ATUALIZACAO = 30000;
const LOCAL_STORAGE_KEY = "servicosSelecionados";
const WAITING_TIME_TOLERANCE_MS = 60 * 60 * 1000;

// Tipos de serviços disponíveis - atualizados para incluir checklist
const TIPOS_SERVICOS = [
  { id: 3, nome: "Pesagem", icone: "⚖️", tipoLocal: 3 },
  { id: 4, nome: "Checklist", icone: "📋", tipoLocal: 4 },
];

// Interface para agendamentos aguardando serviço - atualizada para nova API
interface AgendamentoAguardandoServico {
  idcAgendamento: number;
  idcSite: number;
  codigoAgendamento: string;
  data: string;
  dataChegada?: string;
  dataInicioAtendimento?: string;
  idcMotorista: number;
  nomeMotorista: string;
  cpfMotorista: string;
  idcVeiculo: number;
  placaVeiculo: string;
  nomeModeloVeiculo: string;
  idcLocal?: number;
  nomeLocalAtual?: string;
  tipoLocalAtual?: string;
  idcRota: number;
  codigoRota: string;
  nomeRota: string;
  idcFluxoOperacao: number;
  nomeFluxoOperacao: string;
  nomeTransportadora: string;
  proximoServico?: string;
  idcChecklistProximo?: number;
  situacaoAgendamento: number;
  liberadoParaServico: boolean;
  tempoEspera?: string;
}

// Interface para local de serviço
interface LocalServico {
  idcLocal: number;
  nomeLocal: string;
  codigoLocal: string;
  idcTipoLocal: number;
  nomeTipoLocal: string;
  ocupado: boolean;
  quantidadeAtualVeiculo: number;
  quantidadeMaxVeiculo: number;
}

// Interface para tipo de serviço
interface TipoServico {
  id: number;
  nome: string;
  icone: string;
  tipoLocal: number;
}

// Interface para dados de pesagem
interface DadosPesagem {
  valor: string;
  observacao: string;
}

// Interface para resposta de checklist
interface RespostaChecklist {
  idcPerChkLst: number; // ID da pergunta respondida
  idcPerguntaResposta: number; // ID da opção de resposta selecionada
  observacaoResposta?: string;
}

// Interface para dados de checklist
interface DadosChecklist {
  idcChecklist?: number;
  idcLocalAtividade?: number;
  idcUsuario?: number;
  observacaoGeral: string;
  respostas: RespostaChecklist[];
}

// Interface para estado de alerta
interface AlertState {
  open: boolean;
  message: string;
  severity: "success" | "error" | "warning" | "info";
}

// Interface para a resposta da API de tipo de atendimento
interface TipoAtendimentoResponse {
  tipoAtendimento: string;
  idcChecklist?: number;
}

// Interface para a nova resposta da API de checklist
interface CheckListIdResponse {
  idcChecklist: number;
}

// Modal de detalhes do agendamento
const DetalhesAgendamentoModal: React.FC<{
  open: boolean;
  onClose: () => void;
  agendamento: AgendamentoAguardandoServico | null;
  agendamentoDetalhado: AgendamentoResponseDTO | null;
}> = ({ open, onClose, agendamento, agendamentoDetalhado }) => {
  if (!agendamento) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Typography variant="h6" component="div">
          📋 Detalhes do Agendamento - {agendamento.codigoAgendamento}
        </Typography>
      </DialogTitle>
      <DialogContent dividers>
        {agendamentoDetalhado ? (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
            {/* Informações Básicas */}
            <Box>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: "bold" }}>
                🚛 Informações do Veículo e Motorista
              </Typography>
              <Box
                sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}
              >
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Placa do Veículo
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: "medium" }}>
                    {agendamentoDetalhado.veiculo?.placaVeiculo || "N/A"}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Modelo
                  </Typography>
                  <Typography variant="body1">
                    {agendamentoDetalhado.veiculo?.nomeModeloVeiculo || "N/A"}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Motorista
                  </Typography>
                  <Typography variant="body1">
                    {agendamentoDetalhado.motorista?.nomeMotorista || "N/A"}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Carteira de Habilitação
                  </Typography>
                  <Typography variant="body1">
                    {agendamentoDetalhado.motorista?.carteiraHabilitacao ||
                      "N/A"}
                  </Typography>
                </Box>
              </Box>
            </Box>

            {/* Informações da Rota */}
            <Box>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: "bold" }}>
                🗺️ Informações da Rota
              </Typography>
              <Box
                sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}
              >
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Código da Rota
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: "medium" }}>
                    {agendamentoDetalhado.rota?.codigoRota || "N/A"}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Nome da Rota
                  </Typography>
                  <Typography variant="body1">
                    {agendamentoDetalhado.rota?.nomeRota || "N/A"}
                  </Typography>
                </Box>
              </Box>
            </Box>

            {/* Horários */}
            <Box>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: "bold" }}>
                ⏰ Horários
              </Typography>
              <Box
                sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}
              >
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Data do Agendamento
                  </Typography>
                  <Typography variant="body1">
                    {new Date(agendamento.data).toLocaleString("pt-BR")}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Data de Chegada
                  </Typography>
                  <Typography variant="body1">
                    {agendamento.dataChegada
                      ? new Date(agendamento.dataChegada).toLocaleString(
                          "pt-BR",
                        )
                      : "N/A"}
                  </Typography>
                </Box>
              </Box>
            </Box>

            {/* Status */}
            <Box>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: "bold" }}>
                📊 Status
              </Typography>
              <Box sx={{ display: "flex", gap: 2 }}>
                <Chip
                  label={
                    agendamento.liberadoParaServico ? "Liberado" : "Bloqueado"
                  }
                  color={agendamento.liberadoParaServico ? "success" : "error"}
                  variant="filled"
                />
                {agendamento.tempoEspera && (
                  <Chip
                    label={`Tempo de espera: ${agendamento.tempoEspera}`}
                    color="info"
                    variant="outlined"
                  />
                )}
              </Box>
            </Box>
          </Box>
        ) : (
          <Typography>Carregando detalhes...</Typography>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="primary">
          Fechar
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const ServicosPage: React.FC = () => {
  const siteID = useMemo(
    () => Number(localStorage.getItem("SITE_ID") || 0),
    [],
  );
  const usuarioID = useMemo(
    () => Number(localStorage.getItem("USUARIO_ID") || 0),
    [],
  );

  // Estados principais
  const [tipoServicoSelecionado, setTipoServicoSelecionado] =
    useState<TipoServico | null>(TIPOS_SERVICOS[0]);
  const [locaisServico, setLocaisServico] = useState<LocalServico[]>([]);
  const [localServicoSelecionado, setLocalServicoSelecionado] =
    useState<LocalServico | null>(null);
  const [agendamentosAguardando, setAgendamentosAguardando] = useState<
    AgendamentoAguardandoServico[]
  >([]);
  const [agendamentosEmExecucao, setAgendamentosEmExecucao] = useState<
    AgendamentoResponseDTO[]
  >([]);
  const [agendamentoSelecionado, setAgendamentoSelecionado] =
    useState<AgendamentoAguardandoServico | null>(null);
  const [agendamentoEmAtendimento, setAgendamentoEmAtendimento] =
    useState<AgendamentoResponseDTO | null>(null);
  const [agendamentoDetalhado, setAgendamentoDetalhado] =
    useState<AgendamentoResponseDTO | null>(null);

  // Estado para tipo de atendimento descoberto
  const [tipoAtendimentoAtual, setTipoAtendimentoAtual] = useState<string>("");

  // Estados do formulário de serviço
  const [dadosPesagem, setDadosPesagem] = useState<DadosPesagem>({
    valor: "",
    observacao: "",
  });

  const [dadosChecklist, setDadosChecklist] = useState<DadosChecklist>({
    idcChecklist: undefined,
    idcLocalAtividade: undefined,
    idcUsuario: usuarioID,
    observacaoGeral: "",
    respostas: [],
  });

  // Estados de UI
  const [loading, setLoading] = useState<boolean>(false);
  const [alertState, setAlertState] = useState<AlertState>({
    open: false,
    message: "",
    severity: "success",
  });
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState<boolean>(false);
  const [page, setPage] = useState<number>(0);
  const [rowsPerPage] = useState<number>(15);
  const [_, setForceUpdate] = useState({});

  // Carregar locais por tipo de operação
  const fetchLocaisServico = useCallback(async () => {
    if (!tipoServicoSelecionado) return;

    try {
      const response = await api.get(
        `/Locais/listar-locais-por-tipo-operacao`,
        {
          params: {
            idcSite: siteID,
            idcsTipoOperacao: TIPO_OPERACAO_SERVICOS.toString(),
          },
        },
      );

      // Filtrar apenas os locais do tipo de serviço selecionado
      const locaisFiltrados = response.data.filter(
        (local: any) =>
          local.idcTipoLocal === tipoServicoSelecionado?.tipoLocal,
      );

      const locais = locaisFiltrados.map((local: any) => ({
        idcLocal: local.idcLocal,
        nomeLocal: local.nomeLocal,
        codigoLocal: local.codigoLocal,
        idcTipoLocal: local.idcTipoLocal,
        nomeTipoLocal: local.nomeTipoLocal,
        ocupado: local.ocupado || false,
        quantidadeAtualVeiculo: local.quantidadeAtualVeiculo || 0,
        quantidadeMaxVeiculo: local.quantidadeMaxVeiculo || 1,
      }));

      setLocaisServico(locais);

      // Recuperar local salvo
      const dadosSalvos = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (dadosSalvos) {
        const { tipoServico, localId } = JSON.parse(dadosSalvos);
        if (tipoServico === tipoServicoSelecionado.id) {
          const localEncontrado = locais.find(
            (l: LocalServico) => l.idcLocal === localId,
          );
          if (localEncontrado) {
            setLocalServicoSelecionado(localEncontrado);
          }
        }
      }
    } catch (error: any) {
      console.error("Erro ao carregar locais de serviço:", error);
      setAlertState({
        open: true,
        message: "Erro ao carregar locais de serviço",
        severity: "error",
      });
    }
  }, [siteID, tipoServicoSelecionado]);

  // Carregar agendamentos aguardando serviço usando nova API
  const fetchAgendamentosAguardando = useCallback(async () => {
    if (!localServicoSelecionado || !tipoServicoSelecionado) return;

    try {
      const response = await api.get(`local-servico/aguardando-servico`, {
        params: {
          idcSite: siteID,
          idcTipoLocal: tipoServicoSelecionado.tipoLocal,
        },
      });

      const agendamentos = response.data.map((ag: any) => ({
        ...ag,
        tempoEspera: ag.dataChegada
          ? calculateWaitingTime(ag.dataChegada).timeString
          : "00:00:00",
      }));

      setAgendamentosAguardando(agendamentos);
    } catch (error: any) {
      if (error.response && error.response.status === 404) {
        setAgendamentosAguardando([]);
      } else {
        console.error("Erro ao carregar agendamentos aguardando:", error);
        setAlertState({
          open: true,
          message: "Erro ao carregar agendamentos aguardando atendimento",
          severity: "error",
        });
      }
    }
  }, [siteID, localServicoSelecionado, tipoServicoSelecionado]);

  // Verificar agendamentos em execução no local
  const fetchAgendamentosEmExecucao = useCallback(async () => {
    if (!localServicoSelecionado || !tipoServicoSelecionado) return;

    try {
      const response = await api.get(`/Agendamento`, {
        params: {
          idcSite: siteID,
          idcLocal: localServicoSelecionado.idcLocal,
          situacaoAgendamento: SITUACAO_EM_EXECUCAO,
          // Garante que o fluxo com serviços seja incluído se necessário pela API de tipo
          includes: "veiculo,motorista,ordens,rota,local,fluxoOperacao",
        },
      });

      const agendamentosEmExecucaoData = response.data || [];
      setAgendamentosEmExecucao(agendamentosEmExecucaoData);

      // Se há agendamento em execução, definir como em atendimento
      if (agendamentosEmExecucaoData.length > 0) {
        const agendamentoAtual = agendamentosEmExecucaoData[0];
        setAgendamentoEmAtendimento(agendamentoAtual); // Define como em atendimento

        // Define o tipo de atendimento com base na seleção ATUAL do usuário
        const tipoAtendimento = tipoServicoSelecionado.nome;
        setTipoAtendimentoAtual(tipoAtendimento); // Define o tipo para renderizar o componente correto

        // Se for checklist, busca o ID da checklist
        if (tipoAtendimento === "Checklist") {
          try {
            const checklistResponse = await api.get<CheckListIdResponse>(
              `local-servico/${agendamentoAtual.idcAgendamento}/descobrir-checklist`,
            );
            const idcChecklist = checklistResponse.data.idcChecklist;

            if (idcChecklist) {
              setDadosChecklist((prev) => ({
                ...prev,
                idcChecklist: idcChecklist, // Seta o ID da checklist vindo da API
                idcLocalAtividade: localServicoSelecionado.idcLocal, // Confirma local atual
                idcUsuario: usuarioID,
                // NÃO limpa respostas/observacao aqui, pois está continuando um atendimento existente
              }));
            }
          } catch (chkError) {
            console.error("Erro ao buscar ID da checklist:", chkError);
            setAlertState({
              open: true,
              message: "Falha ao obter dados do checklist em execução.",
              severity: "error",
            });
            setDadosChecklist((prev) => ({ ...prev, idcChecklist: undefined }));
          }
        } else {
          // Se não for checklist, garante que idcChecklist esteja limpo
          setDadosChecklist((prev) => ({ ...prev, idcChecklist: undefined }));
        }
      } else {
        // Se não há mais agendamentos em execução neste local, limpa os estados relacionados
        setAgendamentoEmAtendimento(null);
        setTipoAtendimentoAtual("");
        // Limpa completamente os dados da checklist se não há mais atendimento
        setDadosChecklist((prev) => ({
          ...prev,
          idcChecklist: undefined,
          respostas: [],
          observacaoGeral: "",
        }));
        // Limpa dados da pesagem também
        setDadosPesagem({ valor: "", observacao: "" });
      }
    } catch (error: any) {
      // Trata erro 404 como "nenhum em execução"
      if (error.response && error.response.status === 404) {
        setAgendamentosEmExecucao([]);
        setAgendamentoEmAtendimento(null);
        setTipoAtendimentoAtual("");
        setDadosChecklist((prev) => ({
          ...prev,
          idcChecklist: undefined,
          respostas: [],
          observacaoGeral: "",
        }));
        setDadosPesagem({ valor: "", observacao: "" });
      } else {
        console.error("Erro ao verificar agendamentos em execução:", error);
        // Pode adicionar um setAlertState aqui se desejar notificar o usuário
      }
    }
  }, [
    siteID,
    localServicoSelecionado,
    usuarioID,
    tipoServicoSelecionado, // Adicionada dependência
  ]);

  // Associar veículo ao local usando nova API
  const associarVeiculoAoLocal = async (
    agendamento: AgendamentoAguardandoServico,
  ) => {
    if (!localServicoSelecionado) return;

    try {
      await api.post(
        `local-servico/${agendamento.idcAgendamento}/associar-local`,
        { idcLocal: localServicoSelecionado.idcLocal },
      );
    } catch (error: any) {
      console.error("Erro ao associar veículo ao local:", error);
      throw error;
    }
  };

  // Chamar agendamento para atendimento usando nova API
  const chamarParaAtendimento = async () => {
    // Validações iniciais (agendamento selecionado, local, liberação)
    if (
      !agendamentoSelecionado ||
      !localServicoSelecionado ||
      !tipoServicoSelecionado
    ) {
      setAlertState({
        open: true,
        message: "Selecione um agendamento, local e tipo de serviço",
        severity: "warning",
      });
      return;
    }
    if (!agendamentoSelecionado.liberadoParaServico) {
      setAlertState({
        open: true,
        message: "Agendamento não liberado",
        severity: "error",
      });
      return;
    }

    setLoading(true); // Ativa estado de carregamento

    try {
      // 1. Associa o veículo ao local específico (se necessário)
      if (
        !agendamentoSelecionado.idcLocal ||
        agendamentoSelecionado.idcLocal !== localServicoSelecionado.idcLocal
      ) {
        await associarVeiculoAoLocal(agendamentoSelecionado);
      }

      // 2. Inicia o atendimento
      await api.post(
        `local-servico/${agendamentoSelecionado.idcAgendamento}/iniciar-atendimento`,
      );

      // 3. Busca os detalhes COMPLETOS do agendamento que acabou de iniciar
      const response = await api.get(
        `/Agendamento/${agendamentoSelecionado.idcAgendamento}`,
        {
          params: {
            // Inclui dados necessários para exibição e lógica futura
            includes: "veiculo,motorista,ordens,rota,local,fluxoOperacao",
          },
        },
      );

      // 4. Busca o tipo de atendimento usando nova API
      const tipoAtendimentoResponse = await api.get<TipoAtendimentoResponse>(
        `local-servico/${agendamentoSelecionado.idcAgendamento}/tipo-atendimento`,
      );

      // 5. Atualiza os estados da UI
      setAgendamentoEmAtendimento(response.data); // Define o agendamento ativo
      setTipoAtendimentoAtual(tipoAtendimentoResponse.data.tipoAtendimento); // Define o tipo para renderizar componente certo
      setAgendamentoSelecionado(null); // Limpa a seleção da lista de espera

      // 6. Configura o estado específico do componente de serviço
      if (tipoAtendimentoResponse.data.tipoAtendimento === "Checklist") {
        setDadosChecklist({
          // Reseta completamente o estado da checklist para um novo atendimento
          idcChecklist: tipoAtendimentoResponse.data.idcChecklist, // Usa o ID retornado pela API
          idcLocalAtividade: localServicoSelecionado.idcLocal,
          idcUsuario: usuarioID,
          observacaoGeral: "", // Limpa observação
          respostas: [], // Limpa respostas
        });
        setDadosPesagem({ valor: "", observacao: "" }); // Garante limpeza do outro form
      } else if (tipoAtendimentoResponse.data.tipoAtendimento === "Pesagem") {
        setDadosPesagem({ valor: "", observacao: "" }); // Limpa dados de pesagem
        setDadosChecklist((prev) => ({
          // Garante limpeza do outro form
          ...prev,
          idcChecklist: undefined,
          respostas: [],
          observacaoGeral: "",
        }));
      }

      // 7. Notifica o usuário
      setAlertState({
        open: true,
        message: `Atendimento [${tipoAtendimentoResponse.data.tipoAtendimento}] iniciado!`,
        severity: "success",
      });

      // 8. Recarrega as listas para refletir a mudança
      await fetchAgendamentosAguardando(); // Atualiza lista de espera
      await fetchAgendamentosEmExecucao(); // Confirma o agendamento em atendimento
    } catch (error: any) {
      // Tratamento de erro genérico
      const errorMessage =
        error.response?.data?.error ||
        error.response?.data?.message ||
        error.message ||
        "Erro desconhecido ao chamar agendamento";
      setAlertState({ open: true, message: errorMessage, severity: "error" });
      // Tenta recarregar o estado atual em caso de falha
      await fetchAgendamentosEmExecucao();
    } finally {
      setLoading(false); // Desativa estado de carregamento
    }
  };

  // Finalizar atendimento de pesagem usando nova API
  const finalizarAtendimentoPesagem = async () => {
    if (!agendamentoEmAtendimento) return;

    if (!dadosPesagem.valor || parseFloat(dadosPesagem.valor) <= 0) {
      setAlertState({
        open: true,
        message: "Valor é obrigatório e deve ser maior que zero",
        severity: "error",
      });
      return;
    }

    setLoading(true);
    try {
      const payload = {
        peso: parseInt(dadosPesagem.valor),
        observacao: dadosPesagem.observacao || "",
      };

      await api.post(
        `local-servico/${agendamentoEmAtendimento.idcAgendamento}/executar-pesagem`,
        payload,
      );

      setAlertState({
        open: true,
        message: "Atendimento de pesagem finalizado com sucesso!",
        severity: "success",
      });

      // Limpar estados
      setAgendamentoEmAtendimento(null);
      setTipoAtendimentoAtual("");
      setDadosPesagem({
        valor: "",
        observacao: "",
      });

      // Recarregar dados
      await Promise.all([
        fetchAgendamentosAguardando(),
        fetchAgendamentosEmExecucao(),
      ]);
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.error ||
        error.response?.data?.message ||
        error.message ||
        "Erro ao finalizar atendimento de pesagem";
      setAlertState({ open: true, message: errorMessage, severity: "error" });
    } finally {
      setLoading(false);
    }
  };

  // Finalizar atendimento de checklist usando nova API
  const finalizarAtendimentoChecklist = async () => {
    if (!agendamentoEmAtendimento) return;

    if (
      !dadosChecklist.idcChecklist ||
      !dadosChecklist.idcLocalAtividade ||
      dadosChecklist.respostas.length === 0
    ) {
      setAlertState({
        open: true,
        message:
          "Dados obrigatórios: checklist, local e pelo menos uma resposta",
        severity: "error",
      });
      return;
    }

    setLoading(true);
    try {
      const payload = {
        idcChecklist: dadosChecklist.idcChecklist,
        idcLocalAtividade: dadosChecklist.idcLocalAtividade,
        idcUsuario: dadosChecklist.idcUsuario,
        observacaoGeral: dadosChecklist.observacaoGeral || "",
        respostas: dadosChecklist.respostas,
      };

      const response = await api.post(
        `local-servico/${agendamentoEmAtendimento.idcAgendamento}/executar-checklist`,
        payload,
      );

      setAlertState({
        open: true,
        message: `Atendimento de checklist finalizado! Pontuação: ${response.data.dados.pontuacaoObtida}/${response.data.dados.pontuacaoMaxima}`,
        severity: "success",
      });

      // Limpar estados
      setAgendamentoEmAtendimento(null);
      setTipoAtendimentoAtual("");
      setDadosChecklist({
        idcChecklist: undefined,
        idcLocalAtividade: undefined,
        idcUsuario: usuarioID,
        observacaoGeral: "",
        respostas: [],
      });

      // Recarregar dados
      await Promise.all([
        fetchAgendamentosAguardando(),
        fetchAgendamentosEmExecucao(),
      ]);
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.error ||
        error.response?.data?.message ||
        error.message ||
        "Erro ao finalizar atendimento de checklist";
      setAlertState({ open: true, message: errorMessage, severity: "error" });
    } finally {
      setLoading(false);
    }
  };

  // Continuar atendimento de agendamento em execução
  const continuarAtendimento = async (agendamento: AgendamentoResponseDTO) => {
    // Previne múltiplos cliques ou sobreposição se já houver um atendimento ativo na UI
    if (agendamentoEmAtendimento || !tipoServicoSelecionado) return;

    setAgendamentoEmAtendimento(agendamento); // Define o agendamento como ativo na UI

    // Define o tipo de atendimento com base na seleção ATUAL do usuário
    const tipoAtendimento = tipoServicoSelecionado.nome;
    setTipoAtendimentoAtual(tipoAtendimento); // Define o tipo para renderizar o componente correto

    // Configurar dados específicos do tipo se necessário
    if (tipoAtendimento === "Checklist") {
      try {
        // Busca o tipo de atendimento e ID da checklist se necessário
        const tipoAtendimentoResponse = await api.get<TipoAtendimentoResponse>(
          `local-servico/${agendamento.idcAgendamento}/tipo-atendimento`,
        );

        const idcChecklist = tipoAtendimentoResponse.data.idcChecklist;

        setDadosChecklist((prev) => ({
          ...prev, // Mantém respostas e observação existentes
          idcChecklist: idcChecklist, // Seta o ID da checklist retornado pela API
          idcLocalAtividade: localServicoSelecionado?.idcLocal, // Confirma o local atual
          idcUsuario: usuarioID,
          // NÃO limpa respostas/observação aqui, pois está continuando
        }));
        setDadosPesagem({ valor: "", observacao: "" }); // Garante limpeza do outro form
      } catch (error) {
        console.error("Erro ao buscar ID da checklist para continuar:", error);
        setAlertState({
          open: true,
          message: "Falha ao obter dados do checklist para continuar.",
          severity: "error",
        });
        setDadosChecklist((prev) => ({ ...prev, idcChecklist: undefined }));
      }
    } else if (tipoAtendimento === "Pesagem") {
      setDadosChecklist((prev) => ({
        // Garante limpeza do outro form
        ...prev,
        idcChecklist: undefined,
        // Não limpa respostas/obs aqui, pode ser útil manter se alternar rapidamente
      }));
      // Poderia buscar dados de pesagem existentes aqui se a API suportasse
      // setDadosPesagem({ valor: "VALOR_PREVIO", observacao: "OBS_PREVIA" });
    } else {
      // Se não for nem checklist nem pesagem, limpa ambos os formulários
      setDadosChecklist((prev) => ({ ...prev, idcChecklist: undefined }));
      setDadosPesagem({ valor: "", observacao: "" });
    }
  };

  // Abrir detalhes do agendamento
  const handleAbrirDetalhesAgendamento = async (
    agendamento: AgendamentoAguardandoServico,
  ) => {
    try {
      const response = await api.get(
        `/Agendamento/${agendamento.idcAgendamento}`,
        {
          params: {
            includes: "veiculo,motorista,ordens,rota",
          },
        },
      );

      setAgendamentoDetalhado(response.data);
      setIsDetailsModalOpen(true);
    } catch (error: any) {
      console.error("Erro ao buscar detalhes do agendamento:", error);
      setAlertState({
        open: true,
        message: "Erro ao carregar detalhes do agendamento",
        severity: "error",
      });
    }
  };

  // Mudar tipo de serviço
  const handleTipoServicoChange = (event: any) => {
    const tipoId = event.target.value;
    const tipo = TIPOS_SERVICOS.find((t) => t.id === tipoId) || null;

    setTipoServicoSelecionado(tipo);
    setLocalServicoSelecionado(null);
    setAgendamentoSelecionado(null);
    setAgendamentoEmAtendimento(null);
    setTipoAtendimentoAtual("");
    setDadosPesagem({
      valor: "",
      observacao: "",
    });
    setDadosChecklist({
      idcChecklist: undefined,
      idcLocalAtividade: undefined,
      idcUsuario: usuarioID,
      observacaoGeral: "",
      respostas: [],
    });
  };

  // Mudar local selecionado
  const handleLocalChange = (event: any) => {
    const localId = event.target.value;
    const local = locaisServico.find((l) => l.idcLocal === localId) || null;

    setLocalServicoSelecionado(local);
    setAgendamentoSelecionado(null);
    setAgendamentoEmAtendimento(null);
    setTipoAtendimentoAtual("");

    // Atualizar dados de checklist com o novo local
    if (local) {
      setDadosChecklist((prev) => ({
        ...prev,
        idcLocalAtividade: local.idcLocal,
      }));
    }

    if (local && tipoServicoSelecionado) {
      localStorage.setItem(
        LOCAL_STORAGE_KEY,
        JSON.stringify({
          tipoServico: tipoServicoSelecionado.id,
          localId: local.idcLocal,
        }),
      );
    } else {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
    }
  };

  // Calcular tempo de espera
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

  // Cor do tempo de espera
  const getWaitingTimeColor = (
    diffMs: number,
  ): "success" | "warning" | "error" | "primary" => {
    if (diffMs < 0) return "primary";
    if (diffMs < WAITING_TIME_TOLERANCE_MS / 2) {
      return "success";
    } else if (diffMs < WAITING_TIME_TOLERANCE_MS) {
      return "warning";
    } else {
      return "error";
    }
  };

  // Renderizar componente de serviço baseado no tipo de atendimento atual
  const renderServicoComponent = () => {
    if (!agendamentoEmAtendimento || !tipoAtendimentoAtual) return null;

    switch (tipoAtendimentoAtual) {
      case "Pesagem":
        return (
          <PesagemComponent
            agendamentoEmAtendimento={agendamentoEmAtendimento}
            dadosPesagem={dadosPesagem}
            setDadosPesagem={setDadosPesagem}
            onFinalizar={finalizarAtendimentoPesagem}
            loading={loading}
          />
        );
      case "Checklist":
        return (
          <ChecklistComponent
            agendamentoEmAtendimento={agendamentoEmAtendimento}
            dadosChecklist={dadosChecklist}
            setDadosChecklist={setDadosChecklist}
            onFinalizar={finalizarAtendimentoChecklist}
            loading={loading}
          />
        );
      default:
        return (
          <StyledPaper sx={{ p: 2 }}>
            <Alert severity="warning">
              Tipo de atendimento não suportado: {tipoAtendimentoAtual}
            </Alert>
          </StyledPaper>
        );
    }
  };

  // Efeitos
  useEffect(() => {
    if (tipoServicoSelecionado) {
      fetchLocaisServico();
    }
  }, [tipoServicoSelecionado, fetchLocaisServico]);

  useEffect(() => {
    if (localServicoSelecionado && tipoServicoSelecionado) {
      fetchAgendamentosAguardando();
      fetchAgendamentosEmExecucao();
    }
  }, [
    localServicoSelecionado,
    tipoServicoSelecionado,
    fetchAgendamentosAguardando,
    fetchAgendamentosEmExecucao,
  ]);

  // Timer para atualização automática
  useEffect(() => {
    const timer = setInterval(() => {
      setForceUpdate({});
    }, 1000);

    let dataTimer: ReturnType<typeof setInterval>;
    if (localServicoSelecionado && !agendamentoEmAtendimento) {
      dataTimer = setInterval(() => {
        fetchAgendamentosAguardando();
      }, INTERVALO_ATUALIZACAO);
    }

    return () => {
      clearInterval(timer);
      if (dataTimer) clearInterval(dataTimer);
    };
  }, [
    localServicoSelecionado,
    agendamentoEmAtendimento,
    fetchAgendamentosAguardando,
  ]);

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
        <PageHeader title="Serviços de Atendimento" />

        {/* Header com seletores */}
        <Box sx={{ px: 0, py: 0 }}>
          <StyledPaper sx={{ p: 2 }}>
            <Box sx={{ display: "flex", gap: 2 }}>
              <FormControl fullWidth required size="medium">
                <InputLabel>Tipo de Serviço</InputLabel>
                <Select
                  value={tipoServicoSelecionado?.id || ""}
                  label="Tipo de Serviço"
                  onChange={handleTipoServicoChange}
                  sx={{ backgroundColor: "white" }}
                >
                  <MenuItem value="">
                    <em>Selecione um tipo de serviço</em>
                  </MenuItem>
                  {TIPOS_SERVICOS.map((tipo) => (
                    <MenuItem key={tipo.id} value={tipo.id}>
                      {tipo.icone} {tipo.nome}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl
                fullWidth
                required
                size="medium"
                disabled={!tipoServicoSelecionado}
              >
                <InputLabel>Local de Atendimento</InputLabel>
                <Select
                  value={localServicoSelecionado?.idcLocal || ""}
                  label="Local de Atendimento"
                  onChange={handleLocalChange}
                  sx={{ backgroundColor: "white" }}
                >
                  <MenuItem value="">
                    <em>Selecione um local</em>
                  </MenuItem>
                  {locaisServico.map((local) => (
                    <MenuItem key={local.idcLocal} value={local.idcLocal}>
                      📍 {local.nomeLocal} - {local.codigoLocal}
                      {local.ocupado && " (Em uso)"}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
          </StyledPaper>
        </Box>

        {!tipoServicoSelecionado || !localServicoSelecionado ? (
          <Box
            sx={{
              px: 2,
              pt: 0.2,
              pb: 2,
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StyledPaper
              sx={{
                p: 4,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "column",
                gap: 2,
                minHeight: 300,
                maxWidth: 500,
              }}
            >
              <BuildIcon sx={{ fontSize: 80, color: "text.secondary" }} />
              <Typography
                variant="h5"
                color="text.secondary"
                textAlign="center"
              >
                Selecione um tipo de serviço e local para começar
              </Typography>
            </StyledPaper>
          </Box>
        ) : (
          <Box
            component="main"
            sx={{
              flexGrow: 1,
              display: "flex",
              flexDirection: { xs: "column", md: "row" },
              gap: { xs: 1, sm: 2, md: 2 },
              px: 2,
              pt: 0.5,
              pb: 2,
              overflow: "hidden",
            }}
          >
            {/* Lado Esquerdo - Lista de Agendamentos */}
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
                  {tipoServicoSelecionado?.icone} Aguardando{" "}
                  {tipoServicoSelecionado?.nome}
                </Typography>
                <Button
                  variant="contained"
                  size="medium"
                  startIcon={<RefreshIcon />}
                  onClick={() => {
                    fetchAgendamentosAguardando();
                    fetchAgendamentosEmExecucao();
                  }}
                  disabled={loading}
                  sx={{
                    minHeight: { xs: 40, md: 48 },
                    fontSize: { xs: "0.85rem", md: "0.95rem" },
                  }}
                >
                  Atualizar
                </Button>
              </Box>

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
                          Código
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
                          Chegada
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {agendamentosAguardando
                        .slice(
                          page * rowsPerPage,
                          page * rowsPerPage + rowsPerPage,
                        )
                        .map((agendamento) => {
                          const { diffMs, timeString } = agendamento.dataChegada
                            ? calculateWaitingTime(agendamento.dataChegada)
                            : { diffMs: 0, timeString: "00:00:00" };
                          const waitingColor = getWaitingTimeColor(diffMs);

                          return (
                            <TableRow
                              key={agendamento.idcAgendamento}
                              hover
                              onClick={() =>
                                setAgendamentoSelecionado(agendamento)
                              }
                              onDoubleClick={() =>
                                handleAbrirDetalhesAgendamento(agendamento)
                              }
                              selected={
                                agendamentoSelecionado?.idcAgendamento ===
                                agendamento.idcAgendamento
                              }
                              sx={{
                                cursor: "pointer",
                                backgroundColor:
                                  !agendamento.liberadoParaServico
                                    ? "#ffebee"
                                    : agendamentoSelecionado?.idcAgendamento ===
                                        agendamento.idcAgendamento
                                      ? "action.selected"
                                      : "inherit",
                                "& td, & th": { fontSize: "0.8rem", py: 0.5 },
                                opacity: !agendamento.liberadoParaServico
                                  ? 0.7
                                  : 1,
                              }}
                            >
                              <TableCell sx={{ fontWeight: "bold" }}>
                                {agendamento.placaVeiculo}
                                {!agendamento.liberadoParaServico && (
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
                              <TableCell>{agendamento.nomeMotorista}</TableCell>
                              <TableCell>
                                {agendamento.codigoAgendamento}
                              </TableCell>
                              <TableCell>
                                <Chip
                                  label={
                                    agendamento.liberadoParaServico
                                      ? "Liberado"
                                      : "Bloqueado"
                                  }
                                  size="small"
                                  color={
                                    agendamento.liberadoParaServico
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
                                {agendamento.dataChegada
                                  ? new Date(
                                      agendamento.dataChegada,
                                    ).toLocaleTimeString("pt-BR", {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })
                                  : "N/A"}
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
                          count={agendamentosAguardando.length}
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
                  startIcon={<PlayArrowIcon />}
                  onClick={chamarParaAtendimento}
                  disabled={
                    !agendamentoSelecionado ||
                    !agendamentoSelecionado.liberadoParaServico ||
                    loading ||
                    !!agendamentoEmAtendimento
                  }
                  sx={{
                    minHeight: 48,
                    fontSize: "0.95rem",
                    px: 2.5,
                    width: "auto",
                  }}
                >
                  Chamar para Atendimento
                </Button>
              </Box>
            </StyledPaper>

            {/* Lado Direito - Atendimento */}
            <StyledPaper
              sx={{
                flexBasis: { xs: "100%", md: "40%" },
                flexGrow: 1,
                flexShrink: 1,
                display: "flex",
                flexDirection: "column",
                overflow: "hidden",
                margin: 0,
                gap: 2,
              }}
            >
              {/* Seção 1 - Em Atendimento */}
              {!agendamentoEmAtendimento && (
                <StyledPaper
                  sx={{
                    backgroundColor: "#fff3e0",
                    border: "2px solid #ff9800",
                    p: 2,
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{ fontWeight: "bold", color: "#e65100", mb: 1 }}
                  >
                    🔄 Em Atendimento
                  </Typography>
                  {agendamentosEmExecucao.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                      Nenhum agendamento em atendimento
                    </Typography>
                  ) : (
                    <List dense>
                      {agendamentosEmExecucao.map((ag) => (
                        <ListItem
                          key={ag.idcAgendamento}
                          sx={{
                            border: "1px solid #ffcc02",
                            borderRadius: 1,
                            mb: 1,
                            backgroundColor: "white",
                          }}
                          secondaryAction={
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() => continuarAtendimento(ag)}
                              disabled={!!agendamentoEmAtendimento}
                            >
                              Continuar Atendimento
                            </Button>
                          }
                        >
                          <ListItemText
                            primary={`${ag.veiculo?.placaVeiculo} - ${ag.motorista?.nomeMotorista}`}
                            secondary={`Cód: ${ag.codigoAgendamento}`}
                          />
                        </ListItem>
                      ))}
                    </List>
                  )}
                </StyledPaper>
              )}

              {/* Componentes de Serviço */}
              {renderServicoComponent()}
            </StyledPaper>
          </Box>
        )}
      </Box>

      {/* Snackbar para alertas */}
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

      {/* Modal de detalhes */}
      <DetalhesAgendamentoModal
        open={isDetailsModalOpen}
        onClose={() => {
          setIsDetailsModalOpen(false);
          setAgendamentoDetalhado(null);
        }}
        agendamento={agendamentoSelecionado}
        agendamentoDetalhado={agendamentoDetalhado}
      />
    </div>
  );
};

export default ServicosPage;
