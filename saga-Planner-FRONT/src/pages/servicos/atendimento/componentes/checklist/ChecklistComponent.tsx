import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  FormControl,
  RadioGroup,
  FormControlLabel,
  Radio,
  Chip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Alert,
  CircularProgress,
} from "@mui/material";
import {
  CheckCircle as CheckCircleIcon,
  ExpandMore as ExpandMoreIcon,
  Assignment as AssignmentIcon,
} from "@mui/icons-material";
import StyledPaper from "../../../../../components/StyledPaper";
import { AgendamentoResponseDTO } from "../../../../../interfaces/agendamento";
import api from "../../../../../services/api";

// --- INTERFACES PARA O CHECKLIST COMPLETO (VINDO DA NOVA API) ---
interface OpcaoRespostaDTO {
  idcRspChkLst: number;
  textoResposta: string;
  nroSeqRsp: number;
  bolRspDft: boolean; // Vem como bool no DTO .NET
  vlrPontos: number;
}

interface PerguntaDetalhadaDTO {
  idcPerChkLst: number;
  textoPerguntaChecklist: string;
  perguntaObrigatoria: boolean; // Vem como bool no DTO .NET
  numeroItemChecklist: number;
  opcoes: OpcaoRespostaDTO[];
}

interface GrupoDetalhadoDTO {
  idcGrpChkLst: number;
  nomeGrupoChecklist: string;
  numeroItemGrupo: number;
  perguntas: PerguntaDetalhadaDTO[];
}

interface ChecklistDetalhadoResponseDTO {
  idcChkLst: number;
  nomChkLst: string;
  bolRspObr: boolean;
  maxPontos: number;
  grupos: GrupoDetalhadoDTO[];
}
// --- FIM INTERFACES CHECKLIST COMPLETO ---

// --- INTERFACES PARA OS DADOS DO FORMULÁRIO (ENTRADA DO USUÁRIO) ---
interface RespostaChecklist {
  idcPerChkLst: number; // ID da pergunta respondida
  idcPerguntaResposta: number; // ID da opção de resposta (idcRspChkLst) selecionada
  observacaoResposta?: string;
}

interface DadosChecklist {
  idcChecklist?: number;
  idcLocalAtividade?: number;
  idcUsuario?: number;
  observacaoGeral: string;
  respostas: RespostaChecklist[]; // Array com as respostas do usuário
}
// --- FIM INTERFACES DADOS DO FORMULÁRIO ---

interface ChecklistComponentProps {
  agendamentoEmAtendimento: AgendamentoResponseDTO; // Mantido para contexto, se necessário
  dadosChecklist: DadosChecklist; // idcChecklist virá preenchido AQUI
  setDadosChecklist: (dados: DadosChecklist) => void;
  onFinalizar: () => void;
  loading: boolean; // Loading da finalização
}

const ChecklistComponent: React.FC<ChecklistComponentProps> = ({
  dadosChecklist, // Contém o idcChecklist e as respostas do usuário
  setDadosChecklist,
  onFinalizar,
  loading: finalizing, // Renomeado para clareza
}) => {
  // Estado para armazenar a ESTRUTURA COMPLETA do checklist carregado da API
  const [checklistCompleto, setChecklistCompleto] =
    useState<ChecklistDetalhadoResponseDTO | null>(null);
  // Estado para controlar o carregamento dos dados do checklist
  const [isLoadingChecklist, setIsLoadingChecklist] = useState(false);
  // Estado para controlar a expansão dos grupos
  const [expandedGroups, setExpandedGroups] = useState<{
    [key: number]: boolean;
  }>({});
  // Memoização para obter todas as perguntas do checklist carregado
  const todasPerguntas = useMemo(() => {
    return checklistCompleto?.grupos.flatMap((g) => g.perguntas) ?? [];
  }, [checklistCompleto]);

  // EFEITO ÚNICO PARA CARREGAR O CHECKLIST COMPLETO
  useEffect(() => {
    const carregarChecklistCompleto = async () => {
      // Verifica se temos um ID de checklist vindo das props
      if (dadosChecklist.idcChecklist) {
        setIsLoadingChecklist(true); // Inicia o loading
        setChecklistCompleto(null); // Limpa o estado anterior
        setExpandedGroups({}); // Reseta expansão
        try {
          // Chama a NOVA API para buscar tudo de uma vez
          const response = await api.get<ChecklistDetalhadoResponseDTO>(
            `/Checklist/detalhes-completos/${dadosChecklist.idcChecklist}`,
          );
          const checklistData = response.data;

          // Ordena grupos e perguntas dentro de cada grupo (garantia extra)
          checklistData.grupos.sort(
            (a, b) => a.numeroItemGrupo - b.numeroItemGrupo,
          );
          checklistData.grupos.forEach((grupo) => {
            grupo.perguntas.sort(
              (a, b) => a.numeroItemChecklist - b.numeroItemChecklist,
            );
            grupo.perguntas.forEach((pergunta) => {
              pergunta.opcoes.sort((a, b) => a.nroSeqRsp - b.nroSeqRsp);
            });
          });

          setChecklistCompleto(checklistData); // Armazena a estrutura completa

          // Abre o primeiro grupo por padrão, se houver grupos
          if (checklistData.grupos && checklistData.grupos.length > 0) {
            setExpandedGroups({ [checklistData.grupos[0].idcGrpChkLst]: true });
          }
        } catch (error) {
          console.error(
            "Erro ao carregar detalhes completos do checklist:",
            error,
          );
          setChecklistCompleto(null); // Limpa em caso de erro
          // Adicionar um alerta para o usuário seria bom aqui
        } finally {
          setIsLoadingChecklist(false); // Finaliza o loading
        }
      } else {
        // Se não há idcChecklist nas props, limpa o estado
        setChecklistCompleto(null);
        setExpandedGroups({});
      }
    };

    carregarChecklistCompleto();
  }, [dadosChecklist.idcChecklist]); // Dispara sempre que o ID do checklist mudar

  // --- FUNÇÕES DE MANIPULAÇÃO DE RESPOSTAS (Adaptadas) ---

  // Obtém a resposta do usuário para uma pergunta específica do estado 'dadosChecklist'
  const getRespostaSelecionada = useCallback(
    (idcPergunta: number): RespostaChecklist | undefined => {
      return dadosChecklist.respostas.find(
        (resposta) => resposta.idcPerChkLst === idcPergunta,
      );
    },
    [dadosChecklist.respostas],
  );

  // Atualiza o estado 'dadosChecklist' quando uma opção de resposta é selecionada
  const handleRespostaChange = useCallback(
    (idcPerguntaRespostaSelecionada: number, idcPergunta: number) => {
      const respostasOutrasPerguntas = dadosChecklist.respostas.filter(
        (resposta) => resposta.idcPerChkLst !== idcPergunta,
      );

      const novaResposta: RespostaChecklist = {
        idcPerChkLst: idcPergunta,
        idcPerguntaResposta: idcPerguntaRespostaSelecionada,
      };

      const respostaAnterior = dadosChecklist.respostas.find(
        (r) => r.idcPerChkLst === idcPergunta,
      );
      if (respostaAnterior?.observacaoResposta) {
        novaResposta.observacaoResposta = respostaAnterior.observacaoResposta;
      }

      setDadosChecklist({
        ...dadosChecklist,
        respostas: [...respostasOutrasPerguntas, novaResposta],
      });
    },
    [dadosChecklist, setDadosChecklist],
  );

  // Atualiza a observação de uma resposta específica no estado 'dadosChecklist'
  const handleObservacaoRespostaChange = (
    idcPergunta: number,
    observacao: string,
  ) => {
    const novasRespostas = dadosChecklist.respostas.map((resposta) =>
      resposta.idcPerChkLst === idcPergunta
        ? { ...resposta, observacaoResposta: observacao || undefined }
        : resposta,
    );

    setDadosChecklist({
      ...dadosChecklist,
      respostas: novasRespostas,
    });
  };

  // Controla a expansão/colapso dos grupos (Accordions)
  const handleGroupExpand = useCallback((idcGrupo: number) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [idcGrupo]: !prev[idcGrupo], // Alterna o estado de expansão
    }));
    // Não precisa mais buscar dados aqui, já foram carregados
  }, []);

  // Verifica se todas as perguntas obrigatórias (baseado no checklistCompleto) foram respondidas (no dadosChecklist)
  const isFormularioValido = useCallback((): boolean => {
    if (!checklistCompleto || isLoadingChecklist) return false;

    const perguntasObrigatorias = todasPerguntas.filter(
      (p) => p.perguntaObrigatoria, // Usa o booleano diretamente
    );

    // Verifica se CADA pergunta obrigatória tem uma entrada correspondente no array 'dadosChecklist.respostas'
    return perguntasObrigatorias.every(
      (pergunta) => !!getRespostaSelecionada(pergunta.idcPerChkLst),
    );
  }, [
    checklistCompleto,
    isLoadingChecklist,
    todasPerguntas,
    getRespostaSelecionada,
  ]);

  // Calcula a pontuação atual (baseado nas respostas do usuário) e a máxima (baseado na estrutura)
  const calcularPontuacao = useCallback(() => {
    let pontuacaoAtual = 0;
    let pontuacaoMaxima = checklistCompleto?.maxPontos ?? 0; // Usa o MaxPontos do cabeçalho se disponível

    // Se MaxPontos não veio do cabeçalho (ou para recalcular baseado nas opções carregadas)
    if (pontuacaoMaxima === 0 && todasPerguntas.length > 0) {
      pontuacaoMaxima = todasPerguntas.reduce((maxTotal, pergunta) => {
        const maxPontosPergunta = Math.max(
          ...pergunta.opcoes.map((o) => o.vlrPontos),
          0,
        );
        return maxTotal + maxPontosPergunta;
      }, 0);
    }

    // Calcula pontuação atual baseado nas respostas do usuário e nas opções carregadas
    dadosChecklist.respostas.forEach((respostaUsuario) => {
      // Encontra a pergunta correspondente na estrutura carregada
      const pergunta = todasPerguntas.find(
        (p) => p.idcPerChkLst === respostaUsuario.idcPerChkLst,
      );
      if (pergunta) {
        // Encontra a opção selecionada pelo usuário dentro das opções da pergunta
        const opcaoSelecionada = pergunta.opcoes.find(
          (opt) => opt.idcRspChkLst === respostaUsuario.idcPerguntaResposta,
        );
        if (opcaoSelecionada) {
          pontuacaoAtual += opcaoSelecionada.vlrPontos;
        }
      }
    });

    return { pontuacaoAtual, pontuacaoMaxima };
  }, [checklistCompleto, dadosChecklist.respostas, todasPerguntas]);

  const { pontuacaoAtual, pontuacaoMaxima } = calcularPontuacao();
  const formularioValido = isFormularioValido();

  // JSX Principal
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 1,
        height: "100%",
        overflow: "hidden", // Garante que o Box principal controle o overflow
      }}
    >
      {/* Seção 2: Perguntas (com scroll interno) */}
      {/* Mostra loading enquanto busca o checklist */}
      {isLoadingChecklist ? (
        <StyledPaper
          sx={{
            p: 2,
            flexGrow: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 1,
          }}
        >
          <CircularProgress size={24} />
          <Typography>Carregando checklist...</Typography>
        </StyledPaper>
      ) : checklistCompleto ? ( // Só renderiza o conteúdo se o checklist foi carregado
        <StyledPaper
          sx={{
            p: 1.5,
            flexGrow: 1, // Permite que este Paper cresça
            overflow: "hidden", // Oculta overflow interno, scroll será no Box filho
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Cabeçalho Fixo */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 1,
              flexShrink: 0, // Não encolhe
              borderBottom: "1px solid",
              borderColor: "divider",
              pb: 1,
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: "bold" }}>
              {checklistCompleto.nomChkLst || "Checklist"}
            </Typography>
            {pontuacaoMaxima > 0 && (
              <Chip
                icon={<AssignmentIcon fontSize="small" />}
                label={`${pontuacaoAtual} / ${pontuacaoMaxima} pts`}
                color={
                  pontuacaoAtual === pontuacaoMaxima ? "success" : "primary"
                }
                variant="outlined"
                size="small"
              />
            )}
          </Box>
          {/* Área de Scroll para os Grupos/Perguntas */}
          <Box sx={{ flexGrow: 1, overflowY: "auto", pr: 0.5 }}>
            {checklistCompleto.grupos.length > 0 ? (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                {checklistCompleto.grupos.map((grupo) => (
                  <Accordion
                    key={grupo.idcGrpChkLst}
                    expanded={!!expandedGroups[grupo.idcGrpChkLst]}
                    onChange={() => handleGroupExpand(grupo.idcGrpChkLst)}
                    TransitionProps={{ unmountOnExit: true }} // Melhora performance
                    sx={{
                      "&:before": { display: "none" },
                      boxShadow: "none",
                      border: "1px solid",
                      borderColor: "divider",
                      bgcolor: "transparent", // Fundo transparente para Accordion
                    }}
                    disableGutters
                  >
                    <AccordionSummary
                      expandIcon={<ExpandMoreIcon />}
                      sx={{
                        minHeight: 36,
                        "&.Mui-expanded": { minHeight: 36 },
                        backgroundColor: expandedGroups[grupo.idcGrpChkLst]
                          ? "action.hover" // Cor quando expandido
                          : "grey.50", // Cor quando fechado
                        "& .MuiAccordionSummary-content": {
                          alignItems: "center",
                          margin: "6px 0",
                        },
                        px: 1.5,
                      }}
                    >
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: "medium", flexGrow: 1, mr: 1 }}
                      >
                        {grupo.nomeGrupoChecklist}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{ color: "text.secondary", flexShrink: 0 }}
                      >
                        ({grupo.perguntas?.length || 0} perguntas)
                      </Typography>
                    </AccordionSummary>
                    <AccordionDetails
                      sx={{
                        p: 1,
                        bgcolor: "background.paper", // Fundo branco para detalhes
                        borderTop: "1px solid",
                        borderColor: "divider",
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 1,
                        }}
                      >
                        {grupo.perguntas.map((pergunta) => {
                          const respostaSelecionada = getRespostaSelecionada(
                            pergunta.idcPerChkLst,
                          );
                          return (
                            <Box
                              key={pergunta.idcPerChkLst}
                              sx={{
                                border: "1px solid",
                                borderColor: "divider",
                                borderRadius: 1,
                                p: 1,
                                bgcolor: "background.default", // Fundo levemente cinza para perguntas
                              }}
                            >
                              {/* Texto da Pergunta e Chip Obrigatório */}
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "flex-start",
                                  gap: 1,
                                  mb: 0.5,
                                }}
                              >
                                <Typography
                                  variant="body2"
                                  sx={{ fontWeight: "medium", flex: 1 }}
                                >
                                  {pergunta.textoPerguntaChecklist}
                                </Typography>
                                {pergunta.perguntaObrigatoria && (
                                  <Chip
                                    label="Obrigatório"
                                    size="small"
                                    color="error"
                                    variant="outlined"
                                    sx={{
                                      fontSize: "0.7rem",
                                      height: 20,
                                      ml: "auto",
                                    }} // Move para a direita
                                  />
                                )}
                              </Box>

                              {/* Opções de Resposta (Radio) */}
                              {pergunta.opcoes.length > 0 ? (
                                <FormControl
                                  component="fieldset"
                                  fullWidth
                                  sx={{ mb: respostaSelecionada ? 0.5 : 0 }}
                                >
                                  <RadioGroup
                                    value={
                                      respostaSelecionada?.idcPerguntaResposta ??
                                      ""
                                    }
                                    onChange={(e) =>
                                      handleRespostaChange(
                                        Number(e.target.value),
                                        pergunta.idcPerChkLst,
                                      )
                                    }
                                  >
                                    {pergunta.opcoes.map((opcao) => (
                                      <FormControlLabel
                                        key={opcao.idcRspChkLst}
                                        value={opcao.idcRspChkLst} // ID da opção
                                        control={
                                          <Radio
                                            size="small"
                                            sx={{ py: 0.2 }}
                                          />
                                        }
                                        label={
                                          <Box
                                            sx={{
                                              display: "flex",
                                              alignItems: "center",
                                              gap: 0.5,
                                              width: "100%",
                                            }}
                                          >
                                            <Typography
                                              variant="body2"
                                              sx={{ flexGrow: 1 }}
                                            >
                                              {opcao.textoResposta}
                                            </Typography>
                                            <Chip
                                              label={`${opcao.vlrPontos} pts`}
                                              size="small"
                                              color={
                                                opcao.vlrPontos > 0
                                                  ? "success"
                                                  : "default"
                                              }
                                              variant="outlined"
                                              sx={{
                                                fontSize: "0.65rem",
                                                height: "18px",
                                              }}
                                            />
                                          </Box>
                                        }
                                        sx={{
                                          m: 0,
                                          width: "100%",
                                          "& .MuiFormControlLabel-label": {
                                            width: "calc(100% - 30px)",
                                          }, // Ajusta largura do label
                                        }}
                                      />
                                    ))}
                                  </RadioGroup>
                                </FormControl>
                              ) : (
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                  sx={{
                                    display: "block",
                                    textAlign: "center",
                                    mt: 1,
                                  }}
                                >
                                  Nenhuma opção cadastrada.
                                </Typography>
                              )}

                              {/* Campo de Observação (se resposta selecionada) */}
                              {respostaSelecionada && (
                                <TextField
                                  label="Obs. (opcional)"
                                  multiline
                                  rows={1}
                                  fullWidth
                                  size="small"
                                  value={
                                    respostaSelecionada.observacaoResposta || ""
                                  }
                                  onChange={(e) =>
                                    handleObservacaoRespostaChange(
                                      pergunta.idcPerChkLst, // ID da Pergunta
                                      e.target.value,
                                    )
                                  }
                                  variant="outlined"
                                  sx={{ mt: 0.5 }}
                                />
                              )}
                            </Box> // Fim Box pergunta
                          );
                        })}
                      </Box>{" "}
                      {/* Fim Box map perguntas */}
                    </AccordionDetails>
                  </Accordion> // Fim Accordion grupo
                ))}
              </Box> // Fim Box map grupos
            ) : (
              <Alert severity="info" sx={{ m: 1 }}>
                Nenhum grupo de perguntas encontrado neste checklist.
              </Alert>
            )}
          </Box>{" "}
          {/* Fim Box scroll perguntas */}
        </StyledPaper>
      ) : (
        // Mensagem se não houver checklist definido OU se houve erro no carregamento
        <StyledPaper
          sx={{
            p: 2,
            flexGrow: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Alert severity="warning">
            {dadosChecklist.idcChecklist
              ? "Não foi possível carregar o checklist."
              : "Checklist não definido para este atendimento."}
          </Alert>
        </StyledPaper>
      )}

      {/* Seção 3: Observação Geral e Finalizar (só aparece se o checklist foi carregado) */}
      {checklistCompleto && !isLoadingChecklist && (
        <StyledPaper sx={{ p: 1.5, flexShrink: 0 }}>
          {" "}
          {/* Não encolhe */}
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            <TextField
              label="Observação Geral (opcional)"
              multiline
              rows={2}
              fullWidth
              size="small"
              value={dadosChecklist.observacaoGeral}
              onChange={(e) =>
                setDadosChecklist({
                  ...dadosChecklist,
                  observacaoGeral: e.target.value,
                })
              }
              placeholder="Comentários gerais..."
            />
            {/* Alerta de perguntas obrigatórias */}
            {!formularioValido &&
              checklistCompleto.grupos.length > 0 &&
              todasPerguntas.length > 0 && (
                <Alert severity="warning" sx={{ fontSize: "0.8rem", p: 0.5 }}>
                  Responda todas as perguntas obrigatórias para finalizar.
                </Alert>
              )}
            <Button
              variant="contained"
              color="success"
              size="medium"
              fullWidth
              startIcon={
                finalizing ? (
                  <CircularProgress size={20} color="inherit" />
                ) : (
                  <CheckCircleIcon />
                )
              }
              onClick={onFinalizar}
              disabled={!formularioValido || finalizing || isLoadingChecklist} // Desabilita se inválido ou carregando algo
              sx={{ mt: 0.5 }}
            >
              {finalizing
                ? "Finalizando..."
                : `Finalizar Checklist (${pontuacaoAtual}/${pontuacaoMaxima} pts)`}
            </Button>
          </Box>
        </StyledPaper>
      )}
    </Box> // Fim Box principal
  );
};

export default ChecklistComponent;
