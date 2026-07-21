/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  Stepper,
  Step,
  StepLabel,
  IconButton,
  Typography,
  Tabs,
  Tab,
  useTheme,
  FormControl,
  InputLabel,
  Select,
  OutlinedInput,
  MenuItem,
} from "@mui/material";
import {
  Add,
  Edit,
  Delete,
  ArrowUpward,
  ArrowDownward,
} from "@mui/icons-material";
import { PageHeader } from "../../../components/PageHeader";
import Navbar from "../../../components/Navbar/Navbar";
import StyledPaper from "../../../components/StyledPaper";
import api from "../../../services/api";
import { idEmpresa, MySwal } from "../../../services/globals";
import { toast } from "react-toastify";
import { t } from "i18next";

// Enum para tipos de locais
enum TipoLocalEnum {
  Box = 1,
  Patio = 2,
  Pesagem = 3,
  Checklist = 4,
}

const tiposLocal = [
  { id: 1, nome: "Box" },
  { id: 2, nome: "Pátio" },
  { id: 3, nome: "Pesagem" },
  { id: 4, nome: "Checklist" },
];

interface IFluxoOperacao {
  idcFluxoOperacao: number;
  nomeOperacao: string;
  tipoLocal: string;
}

interface IFluxoGrupo {
  id: number;
  nome: string;
  fluxos: IFluxoOperacao[];
}

interface ServicoFluxoOperacao {
  idcTipoLocal: number;
  nomeTipoLocal?: string; // Para exibição
  numeroSequenciaOperacao: number;
  idcChecklist?: number; // OPCIONAL - só obrigatório se idcTipoLocal === 4
}

interface FluxoOperacaoRequest {
  nomeFluxoOperacao: string;
  idcEmpresa: number;
  servicos: ServicoFluxoOperacao[];
}

interface IServico {
  idcTipoLocal: number;
  nomeTipoLocal: string;
  numeroSequencia: number;
  idcChecklist?: number;
}

const FluxoOperacaoPage: React.FC = () => {
  const theme = useTheme();
  const [fluxoForm, setFluxoForm] = useState<{
    nomeFluxo: string;
    servicos: IServico[];
  }>({
    nomeFluxo: "",
    servicos: [],
  });
  const [openDialog, setOpenDialog] = useState(false);
  const [currentFluxo, setCurrentFluxo] = useState<IFluxoOperacao | null>(null);
  const [activeTab, setActiveTab] = useState(0);
  const [fluxoGrupos, setFluxoGrupos] = useState<IFluxoGrupo[]>([]);

  const [editarFluxo, setEditarFluxo] = useState<boolean>(false);
  const [checklists, setChecklists] = useState<any[]>([]);
  const [loadingChecklists, setLoadingChecklists] = useState(false);
  const [loadingEditData, setLoadingEditData] = useState(false);
  // Estados de cache e inicialização (isInitialized, loadedFluxos, loadingRef) foram removidos.

  // Função de validação seguindo instruções do backend
  const validarFluxoOperacao = (fluxo: {
    nomeFluxo: string;
    servicos: IServico[];
  }): string[] => {
    const erros: string[] = [];

    if (!fluxo.nomeFluxo.trim()) {
      erros.push("Nome do fluxo é obrigatório");
    }

    if (fluxo.servicos.length === 0) {
      erros.push("É necessário adicionar pelo menos um serviço");
    }

    // Validar serviços do tipo Checklist (tipo 4)
    const servicosChecklist = fluxo.servicos.filter(
      (s) => s.idcTipoLocal === TipoLocalEnum.Checklist,
    );
    const servicosSemChecklist = servicosChecklist.filter(
      (s) => !s.idcChecklist || s.idcChecklist === 0,
    );

    if (servicosSemChecklist.length > 0) {
      const sequencias = servicosSemChecklist
        .map((s) => s.numeroSequencia)
        .join(", ");
      erros.push(
        `Serviços do tipo Checklist (sequências: ${sequencias}) devem ter um checklist associado`,
      );
    }

    // Validação de sequências duplicadas não é mais necessária,
    // pois a ordem do array é a fonte da verdade.
    // O código de validação de duplicadas foi removido.

    // Validar se todos os serviços têm tipo de local
    fluxo.servicos.forEach((servico, index) => {
      if (!servico.idcTipoLocal) {
        erros.push(`Serviço ${index + 1}: Tipo de local é obrigatório`);
      }
    });

    return erros;
  };

  const listarChecklists = async () => {
    setLoadingChecklists(true);
    try {
      const response = await api.get("/checklist/listar-checklists", {
        params: {
          idcEmpresa: idEmpresa,
          pageNumber: 1,
          pageSize: 100,
          orderBy: "NomChkLst",
          ascendente: true,
        },
      });
      setChecklists(response.data.items || []);
    } catch (error) {
      console.error("Erro ao buscar checklists:", error);
      setChecklists([]);
    } finally {
      setLoadingChecklists(false);
    }
  };

  // Esta é agora a ÚNICA função que busca os dados dos fluxos para a tela.
  // Ela agora retorna os grupos para ser usada no 'handleSalvarFluxo'.
  const listarFluxoOperacoes = async () => {
    try {
      const response = await api.get(`/FluxoOperacao`, {
        params: { idEmpresa },
      });
      const data = response.data;
      const grupos: IFluxoGrupo[] = data.map((fluxo: any) => ({
        id: fluxo.idcFluxoOperacao,
        nome: fluxo.nomeFluxoOperacao,
        // A API já retorna os serviços (passos) que precisamos para o stepper
        fluxos: fluxo.servicos
          // Garantir que os serviços venham ordenados da API
          .sort(
            (a: any, b: any) =>
              a.numeroSequenciaOperacao - b.numeroSequenciaOperacao,
          )
          .map((s: any) => ({
            idcFluxoOperacao: fluxo.idcFluxoOperacao,
            nomeOperacao: fluxo.nomeFluxoOperacao,
            // O nome está em s.tipoLocal.nomeTipoLocal, e não s.nomeTipoLocal
            tipoLocal: s.tipoLocal.nomeTipoLocal,
          })),
      }));

      setFluxoGrupos(grupos);
      return grupos; // Retorna os grupos para uso síncrono
    } catch (error) {
      console.error("Erro ao carregar fluxos:", error);
      return []; // Retorna array vazio em caso de erro
    }
  };

  // A função 'listarServicosPorFluxo' foi removida por ser redundante.
  // O 'useEffect[activeTab]' também foi removido.

  useEffect(() => {
    const init = async () => {
      await listarFluxoOperacoes();
      await listarChecklists();
      // 'setIsInitialized(true)' foi removido.
    };
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddFluxo = () => {
    setCurrentFluxo(null);
    setEditarFluxo(false);
    setFluxoForm({ nomeFluxo: "", servicos: [] });
    setOpenDialog(true);
  };

  const handleEditFluxo = async (grupo: IFluxoGrupo) => {
    // Prevenção de clique duplo simplificada
    if (loadingEditData) return;

    setOpenDialog(true);
    setEditarFluxo(true);
    setLoadingEditData(true);
    // 'loadingRef.current.add(grupo.id)' foi removido.

    setCurrentFluxo({
      idcFluxoOperacao: grupo.id,
      nomeOperacao: grupo.nome,
      tipoLocal: grupo.fluxos[0]?.tipoLocal || "",
    });

    // Buscar dados completos do fluxo para obter as checklists
    try {
      const response = await api.get(`/FluxoOperacao/${grupo.id}`);
      const fluxoCompleto = response.data;

      // Garantir que os serviços sejam ordenados pela sequência
      const servicosOrdenados = (fluxoCompleto.servicos || []).sort(
        (a: any, b: any) =>
          a.numeroSequenciaOperacao - b.numeroSequenciaOperacao,
      );

      setFluxoForm({
        nomeFluxo: grupo.nome,
        servicos: servicosOrdenados.map((s: any, idx: number) => ({
          idcTipoLocal: s.idcTipoLocal,
          // Este endpoint (detalhe) retorna o nome direto
          nomeTipoLocal:
            s.nomeTipoLocal ||
            tiposLocal.find((t) => t.id === s.idcTipoLocal)?.nome,
          // Usar a sequência da API, ou o índice como fallback
          numeroSequencia: s.numeroSequenciaOperacao || idx + 1,
          idcChecklist: s.idcChecklist || undefined,
        })),
      });
    } catch (error) {
      console.error("Erro ao buscar dados completos do fluxo:", error);
      // Fallback para o método anterior
      setFluxoForm({
        nomeFluxo: grupo.nome,
        servicos: grupo.fluxos.map((f, idx) => ({
          idcTipoLocal:
            tiposLocal.find((tl) => tl.nome === f.tipoLocal)?.id ||
            TipoLocalEnum.Box,
          nomeTipoLocal: f.tipoLocal,
          numeroSequencia: idx + 1,
        })),
      });
    } finally {
      setLoadingEditData(false);
      // 'loadingRef.current.delete(grupo.id)' foi removido.
    }
  };

  const handleDeleteGrupo = async (id: number) => {
    const result = await MySwal.fire({
      title: t("tela_fluxo.dialogo.confirmar_exclusao_titulo"),
      text: t("tela_fluxo.dialogo.confirmar_exclusao_texto"),
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: t("tela_fluxo.dialogo.confirmar_exclusao_confirmar"),
      cancelButtonText: t("tela_fluxo.dialogo.confirmar_exclusao_cancelar"),
    });

    if (!result.isConfirmed) return;

    try {
      const response = await api.delete(`/FluxoOperacao/${id}`);
      toast.success(response.data.message);
      // Após deletar, recarrega a lista para garantir consistência
      await listarFluxoOperacoes();
      // Ajusta a aba ativa para evitar ficar em um índice que não existe mais
      setActiveTab((prev) => (prev > 0 ? prev - 1 : 0));
    } catch (error) {
      console.error("Erro ao deletar grupo:", error);
    }
  };

  const handleSalvarFluxo = async () => {
    if (!validarFormulario()) return;

    try {
      let idFluxoParaManterFoco: number | undefined;

      if (editarFluxo) {
        if (currentFluxo) {
          // Preparar payload seguindo instruções do backend
          const payload: FluxoOperacaoRequest = {
            nomeFluxoOperacao: fluxoForm.nomeFluxo.trim(),
            idcEmpresa: idEmpresa,
            servicos: fluxoForm.servicos.map((s) => ({
              idcTipoLocal: s.idcTipoLocal,
              numeroSequenciaOperacao: s.numeroSequencia,
              // Incluir idcChecklist apenas se for tipo Checklist e tiver valor
              ...(s.idcTipoLocal === TipoLocalEnum.Checklist &&
                s.idcChecklist && { idcChecklist: s.idcChecklist }),
            })),
          };

          const response = await api.put(
            `/FluxoOperacao/${currentFluxo.idcFluxoOperacao}`,
            payload,
          );
          toast.success(response.data.message);
          // Salva o ID do fluxo atual para manter o foco nele após recarregar
          idFluxoParaManterFoco = currentFluxo.idcFluxoOperacao;
        }
      } else {
        // Preparar payload seguindo instruções do backend
        const payload: FluxoOperacaoRequest = {
          nomeFluxoOperacao: fluxoForm.nomeFluxo.trim(),
          idcEmpresa: idEmpresa,
          servicos: fluxoForm.servicos.map((s) => ({
            idcTipoLocal: s.idcTipoLocal,
            numeroSequenciaOperacao: s.numeroSequencia,
            // Incluir idcChecklist apenas se for tipo Checklist e tiver valor
            ...(s.idcTipoLocal === TipoLocalEnum.Checklist &&
              s.idcChecklist && { idcChecklist: s.idcChecklist }),
          })),
        };

        const response = await api.post(`/FluxoOperacao`, payload);
        toast.success(response.data.message);
        // Se é um novo fluxo, não definimos o ID (iremos para o final da lista)
      }

      // --- INÍCIO DA CORREÇÃO ---
      // Recarrega TUDO (abas e steppers) da API
      const novosGrupos = await listarFluxoOperacoes();

      // Decide qual aba deve ficar ativa
      if (idFluxoParaManterFoco && novosGrupos) {
        // Se estava EDITANDO, encontrar o novo índice daquele fluxo
        const novoIndice = novosGrupos.findIndex(
          (g) => g.id === idFluxoParaManterFoco,
        );
        setActiveTab(novoIndice >= 0 ? novoIndice : 0);
      } else if (novosGrupos) {
        // Se estava CRIANDO, ir para a última aba
        setActiveTab(novosGrupos.length > 0 ? novosGrupos.length - 1 : 0);
      }
      // --- FIM DA CORREÇÃO ---

      setOpenDialog(false);
    } catch (error: any) {
      console.error("Erro ao salvar fluxo:", error);

      // Tratamento de erro seguindo instruções do backend
      if (error.response && error.response.data) {
        const errorMessage =
          error.response.data.error ||
          error.response.data.message ||
          "Erro ao salvar fluxo";
        toast.error(errorMessage);
      } else {
        toast.error(`Erro: ${error.message || "Erro ao salvar fluxo"}`);
      }
    }
  };

  const adicionarServico = () => {
    setFluxoForm((prev) => ({
      ...prev,
      servicos: [
        ...prev.servicos,
        {
          idcTipoLocal: TipoLocalEnum.Box, // Valor padrão
          nomeTipoLocal: "Box",
          numeroSequencia: prev.servicos.length + 1,
          idcChecklist: undefined,
        },
      ],
    }));
  };

  const atualizarServico = (index: number, campo: string, valor: any) => {
    // A lógica de reordenar foi movida para 'handleMoverServico'
    const updated = [...fluxoForm.servicos];
    (updated[index] as any)[campo] = valor;

    // Se mudou o tipo de local e não é tipo Checklist, limpar o campo checklist
    if (campo === "idcTipoLocal" && valor !== TipoLocalEnum.Checklist) {
      updated[index].idcChecklist = undefined;
    }

    // Não precisamos reordenar aqui, apenas aplicar a mudança
    setFluxoForm((prev) => ({ ...prev, servicos: updated }));
  };

  // NOVA FUNÇÃO para reordenar os serviços
  const handleMoverServico = (index: number, direcao: "cima" | "baixo") => {
    const servicosAtuais = [...fluxoForm.servicos];

    // Checar limites
    if (direcao === "cima" && index === 0) return;
    if (direcao === "baixo" && index === servicosAtuais.length - 1) return;

    const novoIndex = direcao === "cima" ? index - 1 : index + 1;

    // Remover o item da posição antiga
    const [itemMovido] = servicosAtuais.splice(index, 1);
    // Inserir o item na nova posição
    servicosAtuais.splice(novoIndex, 0, itemMovido);

    // Mapear e reatribuir todas as sequências
    const servicosReordenados = servicosAtuais.map((s, idx) => ({
      ...s,
      numeroSequencia: idx + 1,
    }));

    // Atualizar o estado
    setFluxoForm((prev) => ({
      ...prev,
      servicos: servicosReordenados,
    }));
  };

  const validarFormulario = () => {
    // Validar usando a nova função
    const erros = validarFluxoOperacao(fluxoForm);
    if (erros.length > 0) {
      toast.error(erros.join("\n"));
      return false;
    }
    return true;
  };

  const removerServico = (index: number) => {
    const updated = fluxoForm.servicos.filter((_, i) => i !== index);

    // Reordenar as sequências após remoção
    const reordered = updated.map((s, idx) => ({
      ...s,
      numeroSequencia: idx + 1,
    }));
    setFluxoForm((prev) => ({ ...prev, servicos: reordered }));
  };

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
        <PageHeader title="Fluxo de Operações" />
        <Box
          component="main"
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            pt: 2,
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
              maxHeight: "90vh",
            }}
          >
            <Tabs
              value={activeTab}
              onChange={(_, newValue) => setActiveTab(newValue)}
              textColor="primary"
              indicatorColor="primary"
              variant="scrollable"
              scrollButtons="auto"
              sx={{
                borderBottom: "1px solid #e0e0e0",
                "& .MuiTab-root": {
                  "&:hover, &:focus, &.Mui-selected": {
                    backgroundColor: "transparent",
                  },
                },
              }}
            >
              {fluxoGrupos.map((grupo, idx) => (
                <Tab
                  key={`${grupo.id}-${idx}`} // Usar índice para garantir chave única se nomes se repetirem
                  label={grupo.nome}
                />
              ))}
            </Tabs>

            <Box sx={{ flexShrink: 0, p: 2, display: "flex", gap: 2 }}>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={handleAddFluxo}
              >
                Novo Fluxo
              </Button>

              <Button
                variant="outlined"
                startIcon={<Edit />}
                onClick={() => handleEditFluxo(fluxoGrupos[activeTab])}
                disabled={!fluxoGrupos[activeTab]}
              >
                Editar Fluxo
              </Button>

              {fluxoGrupos[activeTab] && (
                <Button
                  variant="outlined"
                  color="error"
                  startIcon={<Delete />}
                  onClick={() => handleDeleteGrupo(fluxoGrupos[activeTab].id)}
                >
                  Excluir Fluxo
                </Button>
              )}
            </Box>

            <Box sx={{ flex: 1, overflowY: "auto", p: 2 }}>
              <Stepper orientation="vertical" activeStep={-1}>
                {fluxoGrupos[activeTab]?.fluxos.map((fluxo, idx) => (
                  <Step key={`${fluxo.idcFluxoOperacao}-${idx}`}>
                    <StepLabel>
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          width: "100%",
                        }}
                      >
                        <Typography fontWeight="bold">
                          {fluxo.tipoLocal}
                        </Typography>
                      </Box>
                    </StepLabel>
                  </Step>
                ))}
              </Stepper>

              {/* Exibe mensagem se não houver fluxos (serviços) cadastrados para a aba ativa */}
              {fluxoGrupos[activeTab]?.fluxos.length === 0 && (
                <Typography align="center" color="text.secondary" mt={4}>
                  Nenhum serviço cadastrado para este fluxo.
                </Typography>
              )}

              {/* Exibe mensagem se não houver NENHUMA aba (nenhum fluxo) */}
              {fluxoGrupos.length === 0 && (
                <Typography align="center" color="text.secondary" mt={4}>
                  Nenhum fluxo de operação cadastrado.
                </Typography>
              )}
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
              maxHeight: "80vh",
              height: "auto",
              width: "90%",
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
            {currentFluxo ? "Editar Fluxo" : "Novo Fluxo"}
          </DialogTitle>
          <DialogContent
            sx={{
              overflowY: "auto",
              maxHeight: "60vh",
              minHeight: "400px",
              p: 3,
            }}
          >
            {loadingEditData && editarFluxo ? (
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  minHeight: "200px",
                  flexDirection: "column",
                  gap: 2,
                }}
              >
                <Typography variant="body1" color="text.secondary">
                  Carregando dados do fluxo...
                </Typography>
              </Box>
            ) : (
              <Box
                sx={{ mt: 2, display: "flex", flexDirection: "column", gap: 2 }}
              >
                <TextField
                  label="Nome do Fluxo"
                  value={fluxoForm.nomeFluxo}
                  onChange={(e) =>
                    setFluxoForm((prev) => ({
                      ...prev,
                      nomeFluxo: e.target.value,
                    }))
                  }
                  fullWidth
                />

                <Typography variant="subtitle1">Serviços</Typography>
                {fluxoForm.servicos.map((s, idx) => (
                  <Box
                    key={idx}
                    sx={{
                      display: "flex",
                      gap: 1,
                      mb: 2,
                      alignItems: "center",
                      p: 2,
                      border:
                        s.idcTipoLocal === TipoLocalEnum.Checklist
                          ? "2px solid #1976d2"
                          : "1px solid #e0e0e0",
                      borderRadius: 2,
                      backgroundColor:
                        s.idcTipoLocal === TipoLocalEnum.Checklist
                          ? "#f0f7ff"
                          : "transparent",
                      transition: "all 0.3s ease",
                    }}
                  >
                    {/* --- BOTÕES DE REORDENAÇÃO --- */}
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignSelf: "center",
                        mr: 1,
                      }}
                    >
                      <IconButton
                        size="small"
                        onClick={() => handleMoverServico(idx, "cima")}
                        disabled={idx === 0}
                        title="Mover para cima"
                      >
                        <ArrowUpward />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleMoverServico(idx, "baixo")}
                        disabled={idx === fluxoForm.servicos.length - 1}
                        title="Mover para baixo"
                      >
                        <ArrowDownward />
                      </IconButton>
                    </Box>

                    {/* --- CAMPO SEQUÊNCIA (VISUAL) --- */}
                    <TextField
                      label="Seq."
                      type="number"
                      value={s.numeroSequencia}
                      InputProps={{
                        readOnly: true,
                      }}
                      sx={{ width: 60 }}
                      disabled // Desabilitado, pois é controlado pelas setas
                    />

                    {/* --- CAMPO TIPO DE LOCAL --- */}
                    <FormControl sx={{ minWidth: 180, flexGrow: 1 }}>
                      <InputLabel>Tipo de Local</InputLabel>
                      <Select
                        value={s.idcTipoLocal || ""}
                        onChange={(e) => {
                          const selectedId = e.target.value as number;
                          const selectedTipo = tiposLocal.find(
                            (tl) => tl.id === selectedId,
                          );
                          if (selectedTipo) {
                            atualizarServico(
                              idx,
                              "idcTipoLocal",
                              selectedTipo.id,
                            );
                            atualizarServico(
                              idx,
                              "nomeTipoLocal",
                              selectedTipo.nome,
                            );
                          }
                        }}
                        input={<OutlinedInput label="Tipo de Local" />}
                      >
                        {tiposLocal.map((tl) => (
                          <MenuItem key={tl.id} value={tl.id}>
                            {tl.nome}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>

                    {/* Campo de checklist - só aparece se tipo = Checklist */}
                    {s.idcTipoLocal === TipoLocalEnum.Checklist && (
                      <FormControl
                        sx={{
                          minWidth: 180,
                          flexGrow: 1,
                          animation: "slideIn 0.3s ease-in-out",
                          "@keyframes slideIn": {
                            from: {
                              opacity: 0,
                              transform: "translateX(-20px)",
                            },
                            to: { opacity: 1, transform: "translateX(0)" },
                          },
                        }}
                      >
                        <InputLabel
                          error={
                            s.idcTipoLocal === TipoLocalEnum.Checklist &&
                            !s.idcChecklist
                          }
                        >
                          Checklist *
                        </InputLabel>
                        <Select
                          value={s.idcChecklist || ""}
                          onChange={(e) => {
                            const checklistId = e.target.value as number;
                            atualizarServico(
                              idx,
                              "idcChecklist",
                              checklistId || undefined,
                            );
                          }}
                          input={<OutlinedInput label="Checklist *" />}
                          disabled={loadingChecklists}
                          error={
                            s.idcTipoLocal === TipoLocalEnum.Checklist &&
                            !s.idcChecklist
                          }
                          sx={{
                            "& .MuiOutlinedInput-root": {
                              "&.Mui-error": {
                                "& fieldset": {
                                  borderColor: "#d32f2f",
                                  borderWidth: 2,
                                },
                              },
                            },
                          }}
                        >
                          {loadingChecklists ? (
                            <MenuItem disabled>
                              Carregando checklists...
                            </MenuItem>
                          ) : (
                            [
                              <MenuItem key="empty" value="">
                                <em>Selecione a checklist</em>
                              </MenuItem>,
                              ...checklists.map((checklist) => (
                                <MenuItem
                                  key={checklist.idcChkLst}
                                  value={checklist.idcChkLst}
                                  title={`${checklist.nomChkLst} - Esta checklist será executada automaticamente durante o atendimento`}
                                >
                                  {checklist.nomChkLst}
                                </MenuItem>
                              )),
                            ]
                          )}
                        </Select>
                      </FormControl>
                    )}

                    <IconButton
                      color="error"
                      onClick={() => removerServico(idx)}
                      sx={{ ml: 1 }}
                      title="Remover serviço"
                    >
                      <Delete />
                    </IconButton>
                  </Box>
                ))}

                {fluxoForm.servicos.length === 0 && (
                  <Box
                    sx={{
                      p: 4,
                      textAlign: "center",
                      color: "text.secondary",
                      border: "2px dashed #e0e0e0",
                      borderRadius: 2,
                      backgroundColor: "#fafafa",
                    }}
                  >
                    <Typography variant="body2">
                      Nenhum serviço adicionado. Clique em "Adicionar Serviço"
                      para começar.
                    </Typography>
                  </Box>
                )}

                <Button
                  variant="outlined"
                  startIcon={<Add />}
                  onClick={adicionarServico}
                  sx={{
                    mt: 2,
                    "&:hover": {
                      backgroundColor: "#f0f7ff",
                      borderColor: "#1976d2",
                    },
                  }}
                >
                  Adicionar Serviço
                </Button>

                {fluxoForm.servicos.some((s) => s.idcTipoLocal === 4) && (
                  <Box
                    sx={{
                      mt: 2,
                      p: 2,
                      backgroundColor: "#fff3e0",
                      border: "1px solid #ff9800",
                      borderRadius: 1,
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                    }}
                  >
                    <Typography variant="body2" color="#f57c00">
                      ℹ️ <strong>Tipos de serviços:</strong>
                      <br />• <strong>Box:</strong> Atendimento em box
                      <br />• <strong>Pátio:</strong> Serviço em área externa
                      <br />• <strong>Pesagem:</strong> Processo de pesagem
                      <br />• <strong>Checklist:</strong> Requer seleção de
                      checklist obrigatória
                    </Typography>
                  </Box>
                )}

                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "flex-end",
                    mt: 3,
                    gap: 2,
                  }}
                >
                  <Button
                    onClick={() => setOpenDialog(false)}
                    color="inherit"
                    sx={{
                      minWidth: 100,
                      "&:hover": { backgroundColor: "#f5f5f5" },
                    }}
                  >
                    Cancelar
                  </Button>
                  <Button
                    variant="contained"
                    onClick={handleSalvarFluxo}
                    sx={{
                      minWidth: 100,
                      "&:hover": { backgroundColor: "#1565c0" },
                    }}
                    disabled={
                      fluxoForm.servicos.length === 0 ||
                      !fluxoForm.nomeFluxo.trim()
                    }
                  >
                    {currentFluxo ? "Atualizar" : "Salvar"}
                  </Button>
                </Box>
              </Box>
            )}
          </DialogContent>
        </Dialog>
      </Box>
    </Box>
  );
};

export default FluxoOperacaoPage;
