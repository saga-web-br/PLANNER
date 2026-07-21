/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect, useCallback } from "react";
import Navbar from "../../../components/Navbar/Navbar";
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
import { UserForm } from "../../../components/UsuarioForm/UsuarioForm";
import api from "../../../services/api";
import { toast } from "react-toastify";
import { ISituacao, ITipo } from "../../../interfaces/usuario";
import { idEmpresa, MySwal } from "../../../services/globals";
import { PageHeader } from "../../../components/PageHeader";
import { ITransportadora } from "../../../interfaces/veiculo";
import { Column, CustomTable } from "../../../components/Table/GenericTable";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import StyledPaper from "../../../components/StyledPaper";
import { LogoCarregamento } from "../../../components/LogoCarregamento/LogoCarregamento";
import { useTranslation } from "react-i18next";

type User = {
  idcUsuario?: number;
  codigoUsuario: string;
  nomeUsuario: string;
  idcTipoUsuario: number;
  idcTransportadora: number;
  idcSituacaoUsuario: number;
  dataCriacao?: string;
  senha: string;
  confirmacaoSenha?: string;
  nomeTipoUsuario?: string;
  nomeSituacaoUsuario?: string;
  nomeTransportadora?: string;
};

const UsuariosPage: React.FC = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const [searchText, setSearchText] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [tipo, setTipo] = useState<ITipo[]>([]);
  const [situacao, setSituacao] = useState<ISituacao[]>([]);
  const [transportadora, setTransportadora] = useState<ITransportadora[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [totalCount, setTotalCount] = useState(0);
  const [orderBy, setOrderBy] = useState<string>("nomeUsuario");
  const [orderAsc, setOrderAsc] = useState<boolean>(true);

  //#region Requisições
  const listarDados = async () => {
    try {
      setCarregando(true);
      const response = await api.get(`/Usuario/listar-usuarios`, {
        params: {
          idcEmpresa: idEmpresa,
          pageNumber: page,
          pageSize: pageSize,
          orderBy: orderBy,
          ascendente: orderAsc,
        },
      });

      const data = response.data;
      const UsuariosFormatados = data.items.map(
        (usuario: { dataCriacao: any }) => {
          const validade = usuario.dataCriacao;

          return {
            ...usuario,
            dataCriacao:
              validade && validade !== "0001-01-01T00:00:00"
                ? new Date(validade).toLocaleDateString("pt-BR")
                : undefined,
          };
        }
      );
      setUsers(UsuariosFormatados);
      setTotalCount(data.totalCount);
    } catch (error) {
      console.error("Erro ao buscar usuários:", error);
      toast.error(t("tela_usuarios.erro_carregar_usuarios"));
    } finally {
      setCarregando(false);
    }
  };

  const listarDadosReferencia = async () => {
    try {
      const [tiposResponse, situacoesResponse, transportadorasResponse] =
        await Promise.all([
          api.get<ITipo[]>("/Usuario/listar-tipos-usuario"),
          api.get<ISituacao[]>("/Usuario/listar-situacoes"),
          api.get<ITransportadora[]>("/Veiculo/listar-transportadoras", {
            params: { idcEmpresa: idEmpresa },
          }),
        ]);
      setTipo(tiposResponse.data);
      setSituacao(situacoesResponse.data);
      setTransportadora(transportadorasResponse.data);
    } catch (error) {
      console.error("Erro ao carregar dados de referência:", error);
      toast.error(t("tela_usuarios.erro_carregar_dados_referencia"));
    }
  };

  const handleDeleteUser = async (id: number | undefined) => {
    const result = await MySwal.fire({
      title: t("tela_usuarios.confirmar_exclusao_titulo"),
      text: t("tela_usuarios.confirmar_exclusao_texto"),
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: t("tela_usuarios.confirmar_exclusao_confirmar"),
      cancelButtonText: t("tela_usuarios.confirmar_exclusao_cancelar"),
    });

    if (!result.isConfirmed) return;

    try {
      const response = await api.delete(`/Usuario/deletar-usuario/${id}`);
      setUsers((prev) => prev.filter((usuario) => usuario.idcUsuario !== id));
      toast.success(response.data.message);
    } catch (error: any) {
      toast.error(error);
    }
  };

  const handleSubmit = async (formUser: User) => {
    try {
      const dados = {
        ...formUser,
        idcEmpresa: idEmpresa,
      };
      if (isEditing && currentUser?.idcUsuario) {
        const response = await api.put(
          `/Usuario/atualizar-usuario/${currentUser.idcUsuario}`,
          dados
        );
        toast.success(response.data.message);
        setUsers((prev) =>
          prev.map((m) => (m.idcUsuario === formUser.idcUsuario ? formUser : m))
        );
      } else {
        const response = await api.post("/Usuario/cadastrar-usuario", dados);
        setUsers((prev) => [...prev, response.data]);
        toast.success(response.data.mensagem);
      }
      listarDados();
      setOpenDialog(false);
    } catch (error: any) {
      console.log(error);
      const msg =
        error.response?.data?.mensagem ||
        error.response?.data?.Mensagem ||
        error.message ||
        "Erro desconhecido";
      toast.error(msg);
    }
  };
  //#endregion

  //#region Funções
  const handleAddUser = () => {
    setCurrentUser(null);
    setIsEditing(false);
    setOpenDialog(true);
  };

  const handleEditUser = (usuario: User) => {
    setCurrentUser({ ...usuario });
    setIsEditing(true);
    setOpenDialog(true);
  };

  const handleSortRequest = useCallback(
    (property: string) => {
      const isAsc = orderBy === property && orderAsc;
      setOrderAsc(!isAsc);
      setOrderBy(property);
    },
    [orderBy, orderAsc],
  );

  //#endregion

  useEffect(() => {
    listarDadosReferencia();
  }, []);

  useEffect(() => {
    listarDados();
  }, [page, pageSize, orderBy, orderAsc]);

  // Filtro de busca local
  const usuariosFiltrados = users.filter(
    (usuario) =>
      usuario.codigoUsuario.toLowerCase().includes(searchText.toLowerCase()) ||
      usuario.nomeUsuario.toLowerCase().includes(searchText.toLowerCase()) ||
      (usuario.nomeTipoUsuario || "")
        .toLowerCase()
        .includes(searchText.toLowerCase()) ||
      (usuario.nomeTransportadora || "")
        .toLowerCase()
        .includes(searchText.toLowerCase()) ||
      (usuario.nomeSituacaoUsuario || "")
        .toLowerCase()
        .includes(searchText.toLowerCase())
  );

  const colunasUsuario: Column<User>[] = [
    {
      key: "acoes" as keyof User,
      label: t("tela_usuarios.acoes"),
      align: "center",
      minWidth: 100,
      render: (_, row) => (
        <Box sx={{ display: "flex", gap: 0.5, justifyContent: "center" }}>
          <IconButton
            onClick={() => handleEditUser(row)}
            aria-label="editar"
            color="primary"
            size="small"
          >
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton
            onClick={() => handleDeleteUser(row.idcUsuario)}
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
      key: "codigoUsuario",
      label: t("tela_usuarios.codigo_usuario"),
      sortable: true,
      minWidth: 120,
    },
    {
      key: "nomeUsuario",
      label: t("tela_usuarios.nome_usuario"),
      sortable: true,
      minWidth: 150,
    },
    {
      key: "nomeTipoUsuario",
      label: t("tela_usuarios.tipo_usuario"),
      sortable: true,
      minWidth: 120,
    },
    {
      key: "nomeTransportadora",
      label: t("tela_usuarios.transportadora"),
      sortable: true,
      minWidth: 140,
    },
    {
      key: "nomeSituacaoUsuario",
      label: t("tela_usuarios.situacao"),
      sortable: true,
      minWidth: 100,
    },
    {
      key: "dataCriacao",
      label: t("tela_usuarios.data_criacao"),
      sortable: true,
      minWidth: 110,
    },
   
  ];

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
        <PageHeader title={t("tela_usuarios.cadastro_titulo")} />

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
                  flexDirection: { xs: "column", sm: "row" },
                  gap: 2,
                  justifyContent: "flex-end",
                }}
              >
                <TextField
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder={t("tela_usuarios.buscar_usuario")}
                  variant="outlined"
                  size="small"
                  sx={{ width: { xs: "100%", sm: "300px" } }}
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
                  onClick={handleAddUser}
                >
                  {t("tela_usuarios.novo_usuario")}
                </Button>
              </Box>
            </Box>

            <Box sx={{ flex: 1, overflow: "hidden", position: "relative" }}>
              {carregando ? (
                <Box
                  sx={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <LogoCarregamento />
                </Box>
              ) : (
                <CustomTable
                  data={usuariosFiltrados}
                  columns={colunasUsuario}
                  maxHeight="100%"
                  orderBy={orderBy}
  	              orderAsc={orderAsc}
                  onSortRequest={handleSortRequest}
                  externalPagination={{
                    count: totalCount,
                    page: page - 1,
                    rowsPerPage: pageSize,
                    onPageChange: (_, newPage) => setPage(newPage + 1),
                    onRowsPerPageChange: (event) => {
                      setPageSize(parseInt(event.target.value, 10));
                      setPage(1);
                    },
                    showTotalCount: true,
                  }}
                />
              )}

              {!carregando && usuariosFiltrados.length === 0 && searchText && (
                <Box sx={{ p: 4, textAlign: "center" }}>
                  <Typography variant="body1" color="text.secondary">
                    {t("tela_usuarios.nenhum_usuario_encontrado", {
                      search: searchText,
                    })}
                  </Typography>
                </Box>
              )}
            </Box>
          </StyledPaper>
        </Box>

        {/* Diálogo */}
        <Dialog
          open={openDialog}
          onClose={() => setOpenDialog(false)}
          maxWidth="md"
          fullWidth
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
            {isEditing
              ? t("tela_usuarios.editar_usuario")
              : t("tela_usuarios.cadastrar_novo_usuario")}
          </DialogTitle>
          <DialogContent>
            <UserForm
              user={currentUser}
              tipos={tipo}
              situacoes={situacao}
              tipoTransportadora={transportadora}
              onSubmit={handleSubmit}
              onCancel={() => setOpenDialog(false)}
            />
          </DialogContent>
        </Dialog>
      </Box>
    </Box>
  );
};

export default UsuariosPage;
