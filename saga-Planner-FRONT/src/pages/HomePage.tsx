/* eslint-disable @typescript-eslint/no-explicit-any */
// HomePage.tsx
import React, { useEffect, useState } from "react";
import * as XLSX from "xlsx";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Pagination,
  Divider,
} from "@mui/material";
import api from "../services/api";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
  CartesianGrid,
  ReferenceLine,
  LabelList,
} from "recharts";
import Navbar from "../components/Navbar/Navbar";
import { useTranslation } from "react-i18next";
import { LogoCarregamento } from "../components/LogoCarregamento/LogoCarregamento";
import { siteID } from "../services/globals";
import { Ordem } from "../interfaces/agendamento";

interface ISite {
  idcSite: number;
  codigoSite: string;
  nomeSite: string;
  quantidadeCarga?: number;
  quantidadeDescarga?: number;
  capacidadeAgendamento?: number;
}

interface IDadosSiteCarga {
  quantidadeOrdemPreCarga: number;
  quantidadeAgendadoCarga: number;
  capacidadeAgendamentoCarga: number;
}

interface IDadosSiteDescarga {
  quantidadeOrdemPreDescarga: number;
  quantidadeAgendadoDescarga: number;
  capacidadeAgendamentoDescarga: number;
}

const HomePage: React.FC = () => {
  const { t } = useTranslation();
  const [sites, setSites] = useState<ISite[]>([]);

  const [dadosCargaPorSite, setDadosCargaPorSite] = useState<
    Record<number, IDadosSiteCarga | undefined>
  >({});
  const [dadosDescargaPorSite, setDadosDescargaPorSite] = useState<
    Record<number, IDadosSiteDescarga | undefined>
  >({});
  const [quantidadeOrdensAtrasadasCarga, setQuantidadeOrdensAtrasadasCarga] =
    useState<number | null>(null);
  const [
    quantidadeOrdensAtrasadasDescarga,
    setQuantidadeOrdensAtrasadasDescarga,
  ] = useState<number | null>(null);
  const [ordensAtrasadas, setOrdensAtrasadas] = useState<Ordem[]>([]);
  const [ordensAgendadas, setOrdensAgendadas] = useState<Ordem[]>([]);
  const [ordensPendentes, setOrdensPendentes] = useState<Ordem[]>([]);
  const [carregando, setCarregando] = useState(true); // carregamento da página/lista
  const [loadingSiteData, setLoadingSiteData] = useState(false); // carregamento específico ao trocar site

  const [siteAtivo, setSiteAtivo] = useState<number>(0);
  const [pagina, setPagina] = useState(1);
  const itensPorPagina = 8;

  const totalPaginas = Math.ceil(sites.length / itensPorPagina);
  const sitesPaginados = sites.slice(
    (pagina - 1) * itensPorPagina,
    pagina * itensPorPagina
  );

  const exportarExcel = () => {
    const wb = XLSX.utils.book_new();

    // --- Aba "Dados"
    const wsDados = XLSX.utils.aoa_to_sheet([
      ["Carga - Gestão de capacidade"],
      [],
      ["Produção", "Qtde"],
      ["Pré-Agendados", cargaData[0].PreAgendamento ?? 0],
      ["Agendamentos", cargaData[0].Agendamento ?? 0],
      ["Atrasados", quantidadeOrdensAtrasadasCarga],
      [],
      ["Descarga - Gestão de capacidade"],
      [],
      ["Produção", "Qtde"],
      ["Pré-Agendados", descargaData[0].PreAgendamento ?? 0],
      ["Agendamentos", descargaData[0].Agendamento ?? 0],
      ["Atrasados", quantidadeOrdensAtrasadasDescarga],
    ]);
    XLSX.utils.book_append_sheet(wb, wsDados, "Dados");

    // --- Aba "Agendados"
    const agendados = ordensAgendadas; // exemplo
    const wsAgendados = XLSX.utils.json_to_sheet(agendados);
    XLSX.utils.book_append_sheet(wb, wsAgendados, "Agendados");

    // --- Aba "Ordens"
    const wsOrdens = XLSX.utils.json_to_sheet(ordensPendentes);
    XLSX.utils.book_append_sheet(wb, wsOrdens, "Pré-Agendamento");

    // --- Aba "Atrasados"
    const wsAtrasados = XLSX.utils.json_to_sheet(ordensAtrasadas);
    XLSX.utils.book_append_sheet(wb, wsAtrasados, "Atrasados");

    // --- Baixar o arquivo
    XLSX.writeFile(wb, "GestaoCapacidade.xlsx");
  };

  const buscarDadosCarga = async (id: number): Promise<void> => {
    try {
      const response = await api.get<IDadosSiteCarga>(
        "/site/listar-dados-carga",
        {
          params: { idcSite: id },
        }
      );
      setDadosCargaPorSite((prev) => ({ ...prev, [id]: response.data }));
    } catch (error) {
      console.error("Erro ao buscar dados de carga:", error);
      setDadosCargaPorSite((prev) => ({ ...prev, [id]: undefined }));
    }
  };

  const buscarDadosDescarga = async (id: number): Promise<void> => {
    try {
      const response = await api.get<IDadosSiteDescarga>(
        "/site/listar-dados-descarga",
        {
          params: { idcSite: id },
        }
      );
      setDadosDescargaPorSite((prev) => ({ ...prev, [id]: response.data }));
    } catch (error) {
      console.error("Erro ao buscar dados de descarga:", error);
      setDadosDescargaPorSite((prev) => ({ ...prev, [id]: undefined }));
    }
  };

  const obterOrdensAtrasadas = async (siteAtual: number) => {
    const params: any = {
      idcSite: siteAtual,
      ascendente: false,
      orderBy: "data",
      pagina: 1,
      quantidade: 10000,
    };
    params.somenteAtrasadas = true;

    const response = await api.get<Ordem[]>("/Ordem", { params });
    setOrdensAtrasadas(response.data);

    const ordensAtrasadasCarga = response.data.filter((ordem) => {
      return ordem.tipoOperacao == 1;
    });

    const ordensAtrasadasDescarga = response.data.filter((ordem) => {
      return ordem.tipoOperacao == 2;
    });

    setQuantidadeOrdensAtrasadasCarga(ordensAtrasadasCarga.length);
    setQuantidadeOrdensAtrasadasDescarga(ordensAtrasadasDescarga.length);
  };

  const formatarDataLocal = (d: Date) => {
    const ano = d.getFullYear();
    const mes = String(d.getMonth() + 1).padStart(2, "0");
    const dia = String(d.getDate()).padStart(2, "0");
    const hora = String(d.getHours()).padStart(2, "0");
    const min = String(d.getMinutes()).padStart(2, "0");
    const seg = String(d.getSeconds()).padStart(2, "0");

    return `${ano}-${mes}-${dia}T${hora}:${min}:${seg}`; // sem o "Z"
  };

  const obterOrdens = async (siteAtual: number) => {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const params: any = {
      idcSite: siteAtual,
      DataInicio: formatarDataLocal(hoje), // exemplo: 2025-09-18T00:00:00
      DataFim: formatarDataLocal(hoje), // exemplo: 2025-09-18T23:59:59
      ascendente: true,
      pagina: 1,
      quantidade: 10000,
    };
    const response = await api.get<Ordem[]>("/Ordem", { params });

    const ordensAgendadas = response.data.filter((ordem) => {
      return ordem.status == 2 || ordem.status == 4;
    });

    const ordens = response.data.filter((ordem) => {
      return ordem.status == 1;
    });
    console.log(ordens);
    setOrdensAgendadas(ordensAgendadas);
    setOrdensPendentes(ordens);
  };

  useEffect(() => {
    const listarDadosReferencia = async () => {
      try {
        setCarregando(true);
        const response = await api.get<ISite[]>("/Site");
        setSites(response.data);
        if (response.data.length > 0) {
          const siteIdStorage = localStorage.getItem("SITE_ID");
          let siteParaSelecionar: ISite | undefined;

          if (siteIdStorage) {
            const siteId = parseInt(siteIdStorage, 10);
            siteParaSelecionar = response.data.find(
              (site) => site.idcSite === siteId
            );
          }

          if (!siteParaSelecionar) {
            siteParaSelecionar = response.data[0];
          }

          setSiteAtivo(siteParaSelecionar.idcSite);
          localStorage.setItem(
            "SITE_ID",
            siteParaSelecionar.idcSite.toString()
          );
          localStorage.setItem("SITE_NOME", siteParaSelecionar.nomeSite);

          await Promise.all([
            buscarDadosCarga(siteParaSelecionar.idcSite),
            buscarDadosDescarga(siteParaSelecionar.idcSite),
            obterOrdensAtrasadas(siteParaSelecionar.idcSite),
            obterOrdens(siteParaSelecionar.idcSite),
          ]);
        }
      } catch (error) {
        console.error("Erro ao buscar sites:", error);
      } finally {
        setCarregando(false);
      }
    };
    listarDadosReferencia();
  }, []);

  useEffect(() => {
    if (sites.length > 0) {
      sites.forEach((s) => {
        buscarDadosCarga(s.idcSite);
        buscarDadosDescarga(s.idcSite);
      });
    }
  }, [sites]);

  useEffect(() => {
    obterOrdensAtrasadas(siteID);
  }, [siteID]);

  // Quando troca o site ativo, busca os dados se ainda não estiverem em cache
  const handleChangeSite = async (valor: number) => {
    setSiteAtivo(valor);

    const siteSelecionado = sites.find((site) => site.idcSite === valor);
    if (siteSelecionado) {
      localStorage.setItem("SITE_ID", valor.toString());
      localStorage.setItem("SITE_NOME", siteSelecionado.nomeSite);

      // ajustar página para mostrar o card selecionado (UX)
      const index = sites.findIndex((s) => s.idcSite === valor);
      if (index >= 0) {
        setPagina(Math.floor(index / itensPorPagina) + 1);
      }
    }

    const precisaCarga = !dadosCargaPorSite[valor];
    const precisaDescarga = !dadosDescargaPorSite[valor];

    if (precisaCarga || precisaDescarga) {
      setLoadingSiteData(true);
      try {
        await Promise.all([
          precisaCarga ? buscarDadosCarga(valor) : Promise.resolve(),
          precisaDescarga ? buscarDadosDescarga(valor) : Promise.resolve(),
        ]);
      } finally {
        setLoadingSiteData(false);
      }
    }
    window.location.reload();
  };

  const handlePageChange = (
    _event: React.ChangeEvent<unknown>,
    value: number
  ) => {
    setPagina(value);
  };

  // dados para os gráficos usando o cache por site
  const sitesFiltrados = sites.filter((site) => site.idcSite === siteAtivo);
  const cargaSiteDados = dadosCargaPorSite[siteAtivo];
  const descargaSiteDados = dadosDescargaPorSite[siteAtivo];

  const cargaData = sitesFiltrados.map((site) => {
    const d = dadosCargaPorSite[site.idcSite];
    return {
      nome: `${site.nomeSite} (Cap.: ${d?.capacidadeAgendamentoCarga ?? 0})`,
      PreAgendamento: d?.quantidadeOrdemPreCarga ?? 0,
      Agendamento: d?.quantidadeAgendadoCarga ?? 0,
      Capacidade: d?.capacidadeAgendamentoCarga ?? 0,
      Atrasados: quantidadeOrdensAtrasadasCarga,
    };
  });

  const descargaData = sitesFiltrados.map((site) => {
    const d = dadosDescargaPorSite[site.idcSite];
    return {
      nome: `${site.nomeSite} (Cap.: ${d?.capacidadeAgendamentoDescarga ?? 0})`,
      PreAgendamento: d?.quantidadeOrdemPreDescarga ?? 0,
      Agendamento: d?.quantidadeAgendadoDescarga ?? 0,
      Capacidade: d?.capacidadeAgendamentoDescarga ?? 0,
      Atrasados: quantidadeOrdensAtrasadasDescarga,
    };
  });

  if (carregando) return <LogoCarregamento />;

  return (
    <Box sx={{ display: "flex", height: "100vh", bgcolor: "#f5f5f5" }}>
      <Box sx={{ width: 200, flexShrink: 0 }}>
        <Navbar />
      </Box>

      <Box
        sx={{
          flexGrow: 1,
          p: 4,
          overflowY: "auto",
          color: "gray",
          display: "flex",
          flexDirection: "column",
          gap: 4,
        }}
      >
        <Typography
          variant="h4"
          marginTop={4}
          fontWeight="bold"
          textAlign="center"
          color="primary"
        >
          {t("dashboard_title")}
        </Typography>

        <Box sx={{ display: "flex", gap: 4, height: "100%" }}>
          {/* Lista de sites */}
          <Box
            sx={{
              width: "50%",
              display: "flex",
              flexDirection: "column",
              gap: 1,
              maxHeight: "85vh",
              overflowY: "auto",
              p: 4,
            }}
          >
            <Typography variant="h5" textAlign="center" fontWeight="bold">
              {t("select_site")}
            </Typography>

            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: 1,
                justifyContent: "center",
              }}
            >
              {sitesPaginados.map((site) => (
                <Card
                  key={site.idcSite}
                  sx={{
                    width: 210,
                    bgcolor: siteAtivo === site.idcSite ? "#1e88e5" : "#fff",
                    color: siteAtivo === site.idcSite ? "#fff" : "gray",
                    borderRadius: 2,
                    cursor: "pointer",
                    transition: "0.1s",
                    "&:hover": { transform: "scale(1.05)" },
                    boxShadow:
                      siteAtivo === site.idcSite
                        ? "0 0 15px rgba(30,136,229,0.8)"
                        : "0 0 5px rgba(0,0,0,0.1)",
                    border: "1px solid #ccc",
                    p: 1,
                  }}
                  onClick={() => handleChangeSite(site.idcSite)}
                >
                  <CardContent>
                    <Typography
                      textAlign="center"
                      fontWeight="bold"
                      fontSize={15}
                    >
                      {site.nomeSite}
                    </Typography>
                    <Divider sx={{ my: 1 }} />
                    <Typography textAlign="center" variant="body2" mb={1}>
                      {site.codigoSite}
                    </Typography>

                    {/* Carga e descarga */}
                    <Box display="flex" justifyContent="space-around" mt={1}>
                      <Box textAlign="center">
                        <Typography variant="body2" color="black" fontSize={15}>
                          {t("cargo")}
                        </Typography>
                        <Typography
                          fontWeight="bold"
                          color="black"
                          fontSize={30}
                        >
                          {dadosCargaPorSite[site.idcSite]
                            ?.quantidadeAgendadoCarga ?? 0}
                        </Typography>
                      </Box>
                      <Box textAlign="center">
                        <Typography variant="body2" color="black" fontSize={15}>
                          {t("unload")}
                        </Typography>
                        <Typography
                          fontWeight="bold"
                          color="black"
                          fontSize={30}
                        >
                          {dadosDescargaPorSite[site.idcSite]
                            ?.quantidadeAgendadoDescarga ?? 0}
                        </Typography>
                      </Box>
                    </Box>

                    {/* Capacidade */}
                    <Box textAlign="center" mt={1}>
                      <Typography variant="body2" color="black" fontSize={15}>
                        {t("capacidade")}
                      </Typography>
                      <Typography fontWeight="bold" color="black" fontSize={20}>
                        {((dadosCargaPorSite?.[site.idcSite]?.capacidadeAgendamentoCarga ?? 0) +
                          (dadosDescargaPorSite?.[site.idcSite]?.capacidadeAgendamentoDescarga ?? 0))}
                      </Typography>

                    </Box>
                  </CardContent>
                </Card>
              ))}
            </Box>

            <Box display="flex" justifyContent="center" mt={2}>
              <Pagination
                count={totalPaginas}
                page={pagina}
                onChange={handlePageChange}
                color="primary"
              />
            </Box>
          </Box>

          {/* Gráficos */}

          <Box
            sx={{ flex: 1, display: "flex", flexDirection: "column", gap: 4 }}
          >
            <Box display="flex" justifyContent="flex-end" mt={-10}>
              <button
                style={{
                  backgroundColor: "green",
                  color: "white",
                  padding: "8px 16px",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
                onClick={exportarExcel}
              >
                Exportar Excel
              </button>
            </Box>
            <Card sx={{ p: 2, borderRadius: 3 }}>
              <Typography textAlign="center" fontWeight="bold">
                CARGA - GESTÃO DE CAPACIDADE
              </Typography>

              {/* se estiver carregando os dados do site selecionado, mostrar loader no lugar do gráfico */}
              {loadingSiteData && !cargaSiteDados ? (
                <Box
                  display="flex"
                  justifyContent="center"
                  alignItems="center"
                  height={300}
                >
                  <LogoCarregamento />
                </Box>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={cargaData} margin={{ top: 20, bottom: 60 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="nome"
                      textAnchor="end"
                      height={80}
                      tick={{ fontSize: 13, fontWeight: "bolder" }}
                    />
                    <YAxis
                      domain={[
                        0,
                        (cargaSiteDados?.capacidadeAgendamentoCarga ?? 0) + 5,
                      ]}
                    />
                    <Tooltip />
                    <Legend />
                    <ReferenceLine
                      y={cargaSiteDados?.capacidadeAgendamentoCarga}
                      stroke="#4CAF50"
                      strokeDasharray="6 3"
                      label={{
                        value: "Capacidade",
                        position: "top",
                        fill: "#4CAF50",
                        fontWeight: "bold",
                      }}
                    />
                    <Bar dataKey="PreAgendamento" fill="#ADD8E6">
                      <LabelList dataKey="PreAgendamento" position="top" />
                    </Bar>
                    <Bar dataKey="Agendamento" fill="#90ee90">
                      <LabelList dataKey="Agendamento" position="top" />
                    </Bar>
                    <Bar dataKey="Atrasados" fill="#B21613">
                      <LabelList dataKey="Atrasados" position="top" />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </Card>

            <Card sx={{ p: 2, borderRadius: 3 }}>
              <Typography textAlign="center" fontWeight="bold">
                DESCARGA - GESTÃO DE CAPACIDADE
              </Typography>

              {loadingSiteData && !descargaSiteDados ? (
                <Box
                  display="flex"
                  justifyContent="center"
                  alignItems="center"
                  height={300}
                >
                  <LogoCarregamento />
                </Box>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={descargaData}
                    margin={{ top: 20, bottom: 60 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="nome"
                      textAnchor="end"
                      height={80}
                      tick={{ fontSize: 13, fontWeight: "bolder" }}
                    />
                    <YAxis
                      domain={[
                        0,
                        (descargaSiteDados?.capacidadeAgendamentoDescarga ??
                          0) + 5,
                      ]}
                    />
                    <Tooltip />
                    <Legend />
                    <ReferenceLine
                      y={descargaSiteDados?.capacidadeAgendamentoDescarga}
                      stroke="#4CAF50"
                      strokeDasharray="6 3"
                      label={{
                        value: "Capacidade",
                        position: "top",
                        fill: "#4CAF50",
                        fontWeight: "bold",
                      }}
                    />
                    <Bar dataKey="PreAgendamento" fill="#ADD8E6">
                      <LabelList dataKey="PreAgendamento" position="top" />
                    </Bar>
                    <Bar dataKey="Agendamento" fill="#90ee90">
                      <LabelList dataKey="Agendamento" position="top" />
                    </Bar>
                    <Bar dataKey="Atrasados" fill="#B21613">
                      <LabelList dataKey="Atrasados" position="top" />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </Card>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default HomePage;
