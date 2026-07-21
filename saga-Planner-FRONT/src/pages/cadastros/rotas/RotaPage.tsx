/* eslint-disable react-hooks/rules-of-hooks */
import React, { useEffect, useState } from "react";
import Navbar from "../../../components/Navbar/Navbar";
import AddIcon from '@mui/icons-material/Add';
import Box from "@mui/material/Box";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  List,
  ListItem,
  ListItemText,
  MenuItem,
  Select,
  SelectChangeEvent,
  TextField,
  Typography,
  InputAdornment,
  useTheme,
} from "@mui/material";
import { IRota } from "../../../interfaces/rota";
import api from "../../../services/api";
import { PageHeader } from "../../../components/PageHeader";
import { Add, Search as SearchIcon } from "@mui/icons-material";
import { Column, CustomTable } from "../../../components/Table/GenericTable";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { toast } from "react-toastify";
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import { idEmpresa } from "../../../services/globals";
import { ITransportadora } from "../../../interfaces/veiculo";
import StyledPaper from "../../../components/StyledPaper";
import { LogoCarregamento } from "../../../components/LogoCarregamento/LogoCarregamento";
import { t } from "i18next";

const initialRotaState: IRota = {
  idcRota: 0,
  idcTransportadora: 0,
  codigoRota: "",
  nomeRota: "",
  codigoProprietario: "",
  nomeTransportadora: "",
  faixasCep: [],
};

const RotaPage: React.FC = () => {
  const theme = useTheme();
  const MySwal = withReactContent(Swal);
  const [carregando, setCarregando] = useState(true);
  const [rotas, setRotas] = useState<IRota[]>([]);
  const [searchText, setSearchText] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const [page, setPage] = useState(0);
  const [currentRota, setCurrentRota] = useState<IRota>(initialRotaState);
  const [transportadora, setTransportadora] = useState<ITransportadora[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [novaFaixa, setNovaFaixa] = useState({
    codigoCepInicial: "",
    codigoCepFinal: "",
  });

  const handleAddFaixa = () => {
    if (!novaFaixa.codigoCepInicial || !novaFaixa.codigoCepFinal) return;

    setCurrentRota((prev) => ({
      ...prev,
      faixasCep: [
        ...(prev.faixasCep || []),
        {
          idcRotaCep: 0,
          idcRota: prev.idcRota,
          ...novaFaixa,
        },
      ],
    }));

    setNovaFaixa({ codigoCepInicial: "", codigoCepFinal: "" });
  };

  const handleRemoveFaixa = (index: number) => {
    setCurrentRota((prev) => ({
      ...prev,
      faixasCep: prev.faixasCep.filter((_, i) => i !== index),
    }));
  };

  const listarRotas = async () => {
    try {
      setCarregando(true);
      const response = await api.get<IRota[]>("/rota");
      setRotas(response.data);
    } catch (err) {
      console.error("Erro ao buscar rotas:", err);
      toast.error("Erro ao carregar rotas");
    } finally {
      setCarregando(false);
    }
  };

  const handleAddTransportadora = () => {
    setCurrentRota(initialRotaState);
    setIsEditing(false);
    setOpenDialog(true);
  };

  const handleEditRota = (rota: IRota) => {
    setCurrentRota({
      ...rota,
    });
    setIsEditing(true);
    setOpenDialog(true);
  };

  const handleDeleteRota = async (id: number | undefined) => {
    if (!id) return;
  
    const result = await MySwal.fire({
      title: 'Deseja realmente deletar esta rota?',
      text: 'Essa ação não poderá ser desfeita.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sim, deletar',
      cancelButtonText: 'Cancelar',
    });
  
    if (!result.isConfirmed) return;
  
    try {
      await api.delete(`/rota/${id}`, {
        params: {rota: id}
      });
      toast.success("Rota deletada com sucesso!");
      setRotas((prev) => prev.filter((rota) => rota.idcRota !== id));
  
      if (rotas.length === 1 && page > 0) {
        setPage(page - 1);
      }
    } catch (error) {
      toast.error("Erro ao deletar rota.");
      console.error("Erro ao deletar rota:", error);
    }
  };

  const listarTransportadoras = async () => {
    try {
      const response = await api.get<ITransportadora[]>("/Veiculo/listar-transportadoras", {
          params: {idcEmpresa: idEmpresa}
        })
      setTransportadora(response.data)
    } catch (error) {
      console.error("Erro ao carregar transportadoras:", error);
      toast.error("Erro ao carregar transportadoras");
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    const newValue = value;
    setCurrentRota((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : newValue,
    }));
  };

  const handleSelectChange = (e: SelectChangeEvent) => {
    const { name, value } = e.target;
    console.log(e)
    setCurrentRota(prev => ({
      ...prev,
      [name]: Number(value)
    }));
  };

  function formatarCep(valor: string): string {
    const apenasNumeros = valor.replace(/\D/g, '');
    return apenasNumeros.replace(/^(\d{5})(\d{0,3})/, '$1-$2').substr(0, 9);
  }
  

  const handleSubmit = async () => {
    try {
      if (isEditing && currentRota.idcRota) {
        const faixasNovas = currentRota.faixasCep.filter(faixa => faixa.idcRotaCep === 0);
        await api.put(`/rota/${currentRota.idcRota}`, {
            ...currentRota,
            faixasCep: faixasNovas
          });
        listarRotas();
        toast.success("Rota editada com sucesso!");
      } else {
        await api.post("/rota", currentRota);
        listarRotas();
        toast.success("Rota cadastrada com sucesso!");
      }
      setOpenDialog(false);
    } catch (error) {
      console.error("Erro ao salvar rota:", error);
      toast.error("Erro ao salvar rota");
    }
  };

  useEffect(() => {
    listarRotas();
    listarTransportadoras();
  }, []);

  // Filtro de busca local
  const rotasFiltradas = rotas.filter((rota) =>
    rota.codigoRota.toLowerCase().includes(searchText.toLowerCase()) ||
    rota.nomeRota.toLowerCase().includes(searchText.toLowerCase()) ||
    (rota.faixasCep || []).some(faixa => 
      faixa.codigoCepInicial.includes(searchText) ||
      faixa.codigoCepFinal.includes(searchText)
    )
  );

  const columns: Column<IRota>[] = [
    {
      key: "acoes" as keyof IRota,
      label: t("tela_rota.tabela.acoes"),
      align: "center",
      minWidth: 100,
      render: (_, row) => (
        <Box sx={{ display: "flex", gap: 0.5, justifyContent: "center" }}>
          <IconButton
            onClick={() => handleEditRota(row)}
            aria-label="editar"
            color="primary"
            size="small"
          >
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton
            onClick={() => handleDeleteRota(row.idcRota)}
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
      key: "codigoRota", 
      label: t("tela_rota.tabela.codigo"), 
      sortable: true,
      minWidth: 100,
      render: (value) => (
        <Typography variant="body2" sx={{ fontSize: { xs: "0.75rem", sm: "0.875rem" }, fontWeight: "bold" }}>
          {value}
        </Typography>
      ),
    },
    { 
      key: "nomeRota", 
      label: t("tela_rota.tabela.nome"), 
      sortable: true,
      minWidth: 150,
      render: (value) => (
        <Typography variant="body2" sx={{ fontSize: { xs: "0.75rem", sm: "0.875rem" } }}>
          {value}
        </Typography>
      ),
    },
    { 
      key: "codigoProprietario", 
      label: t("tela_rota.tabela.codigoTransportadora"), 
      sortable: true,
      minWidth: 150,
      render: (value) => (
        <Typography variant="body2" sx={{ fontSize: { xs: "0.75rem", sm: "0.875rem" } }}>
          {value}
        </Typography>
      ),
    },
    { 
      key: "nomeTransportadora", 
      label: t("tela_rota.tabela.nomeTransportadora"), 
      sortable: true,
      minWidth: 150,
      render: (value) => (
        <Typography variant="body2" sx={{ fontSize: { xs: "0.75rem", sm: "0.875rem" } }}>
          {value}
        </Typography>
      ),
    },
    {
      key: "faixasCep" as keyof IRota,
      label: t("tela_rota.tabela.faixasCep"),
      minWidth: 200,
      render: (_, row) => (
        <Typography variant="body2" sx={{ fontSize: { xs: "0.75rem", sm: "0.875rem" } }}>
          {row.faixasCep && row.faixasCep.length > 0
            ? row.faixasCep
                .map((f) => `${f.codigoCepInicial} - ${f.codigoCepFinal}`)
                .join(", ")
            : "Nenhuma faixa"}
        </Typography>
      ),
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
        <PageHeader title={t("tela_rota.titulo")}/>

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
                  placeholder={t("tela_rota.buscar")}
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
                  sx={{
                    textTransform: "none",
                    whiteSpace: "nowrap",
                    minWidth: { xs: "100%", sm: "auto" },
                  }}
                >
                  {t("tela_rota.novaRota")}
                </Button>
              </Box>
            </Box>

            <Box sx={{ flex: 1, overflow: "hidden" }}>
              <CustomTable
                data={rotasFiltradas}
                columns={columns}
                maxHeight="100%"
              />

              {rotasFiltradas.length === 0 && searchText && (
                <Box sx={{ p: 4, textAlign: "center" }}>
                  <Typography variant="body1" color="text.secondary">
                    Nenhuma rota encontrada com os critérios de busca "{searchText}"
                  </Typography>
                </Box>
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
            {isEditing ? "Editar Rota" : "Adicionar Rota"}
          </DialogTitle>
          <DialogContent>
            <Box
              component="form"
              display="flex"
              flexDirection="column"
              gap={2}
              mt={2}
            >
              <Box display="flex" flexWrap="wrap" gap={2}>
                <TextField
                  name="nomeRota"
                  label="Nome *"
                  value={currentRota.nomeRota}
                  onChange={handleInputChange}
                  sx={{ flex: { xs: "1 1 100%", sm: "1 1 300px" } }}
                  required
                />
                <TextField
                  name="codigoRota"
                  label="Código *"
                  value={currentRota.codigoRota}
                  onChange={handleInputChange}
                  sx={{ flex: { xs: "1 1 100%", sm: "1 1 200px" } }}
                  required
                />
              </Box>

              <FormControl fullWidth>
                <InputLabel id="transportadora-label">Transportadora *</InputLabel>
                <Select
                    labelId="transportadora-label"
                    name="idcTransportadora"
                    value={currentRota.idcTransportadora?.toString() ?? ""}
                    onChange={handleSelectChange}
                    label="Transportadora *"
                    required
                >
                    {transportadora.map((tipo) => (
                    <MenuItem key={tipo.idcTransportadora} value={tipo.idcTransportadora}>
                        {tipo.nomeTransportadora}
                    </MenuItem>
                    ))}
                </Select>
                </FormControl>
              <Box mt={4}>
                <h4 
                  style={{fontSize: "1.5rem",
                  fontWeight: "bold",
                  color: "#1976d2",
                  textAlign: "center",
                  backgroundColor: "#f5f5f5",
                  borderBottom: "1px solid #ddd",
                  borderTopLeftRadius: "12px",
                  borderTopRightRadius: "12px",}}>
                    Faixas de CEP
                    </h4>
                <Box display="flex" gap={2} mb={2}>
                  <TextField
                    label="CEP Inicial"
                    value={novaFaixa.codigoCepInicial}
                    onChange={(e) =>
                      setNovaFaixa((prev) => ({
                        ...prev,
                        codigoCepInicial: formatarCep(e.target.value),
                      }))
                    }
                    sx={{ flex: { xs: "1 1 100%", sm: "1 1 200px" } }}
                    placeholder="00000-000"
                  />
                  <TextField
                    label="CEP Final"
                    value={novaFaixa.codigoCepFinal}
                    onChange={(e) =>
                      setNovaFaixa((prev) => ({
                        ...prev,
                        codigoCepFinal: formatarCep(e.target.value),
                      }))
                    }
                    sx={{ flex: { xs: "1 1 100%", sm: "1 1 200px" } }}
                    placeholder="99999-999"
                  />
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={handleAddFaixa}
                    disabled={!novaFaixa.codigoCepInicial || !novaFaixa.codigoCepFinal}
                    sx={{
                        borderRadius: '8px',
                        minWidth: { xs: "100%", sm: "auto" },
                        height: '56px',
                        px: 3,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 1,
                    }}
                  >
                    <AddIcon />
                    <Typography sx={{ display: { xs: "inline", sm: "none" } }}>
                      Adicionar Faixa
                    </Typography>
                  </Button>
                </Box>

                <Box sx={{ 
                  maxHeight: "200px", 
                  overflowY: "auto",
                  border: currentRota.faixasCep?.length ? "1px solid #e0e0e0" : "none",
                  borderRadius: 1,
                }}>
                  {currentRota.faixasCep?.length === 0 && (
                    <Typography 
                      variant="body2" 
                      color="text.secondary" 
                      sx={{ p: 2, textAlign: "center", fontStyle: "italic" }}
                    >
                      Nenhuma faixa de CEP adicionada
                    </Typography>
                  )}
                  <List dense>
                    {currentRota.faixasCep?.map((faixa, index) => (
                      <ListItem
                        key={index}
                        secondaryAction={
                          <IconButton
                            edge="end"
                            onClick={() => handleRemoveFaixa(index)}
                            color="error"
                            size="small"
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        }
                        sx={{
                          borderBottom: index < (currentRota.faixasCep?.length || 0) - 1 
                            ? "1px solid #f0f0f0" 
                            : "none"
                        }}
                      >
                        <ListItemText
                          primary={`${faixa.codigoCepInicial} - ${faixa.codigoCepFinal}`}
                          sx={{
                            "& .MuiListItemText-primary": {
                              fontSize: { xs: "0.85rem", sm: "0.95rem" },
                              fontFamily: "monospace",
                            }
                          }}
                        />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              </Box>
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: { xs: 2, sm: 3 }, gap: 1 }}>
            <Button
              onClick={() => setOpenDialog(false)}
              color="secondary"
              sx={{ flex: { xs: "1 1 120px", sm: "0 0 auto" } }}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSubmit}
              color="primary"
              variant="contained"
              sx={{ flex: { xs: "1 1 120px", sm: "0 0 auto" } }}
            >
              {isEditing ? "Atualizar" : "Salvar"}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
};

export default RotaPage;