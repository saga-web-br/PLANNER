/* eslint-disable @typescript-eslint/no-explicit-any */

import { useState, useEffect, useRef, useMemo } from "react";
import { toast, ToastContainer } from "react-toastify";

import api from "../../services/api";
import { idEmpresa } from "../../services/globals";
import { PaginaIdentificacao } from "./PaginaIdentificacao";
import { PaginaConfirmacao } from "./PaginaConfirmacao";
import { PaginaCheckinSucesso } from "./PaginaCheckIn";

import { AgendamentoResponseDTO } from "../../interfaces/agendamento";
import { detectarTipoIdentificacao } from "./Globals";
import { PaginaInicio } from "./InicioTotem";

const App = () => {
  const [currentPage, setCurrentPage] = useState("inicio");
  const [currentTime, setCurrentTime] = useState(new Date());
  const [identificacao, setIdentificacao] = useState("");
  const [agendamentoSelecionado, setAgendamentoSelecionado] =
    useState<AgendamentoResponseDTO | null>(null);
  const [loading, setLoading] = useState(false);
  const [localAtendimento, setLocalAtendimento] = useState(null);

  const successScreenTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  useEffect(() => {
    const cssHref =
      "https://cdn.jsdelivr.net/npm/react-toastify@9.1.3/dist/ReactToastify.min.css";
    if (!document.querySelector(`link[href="${cssHref}"]`)) {
      const link = document.createElement("link");
      link.href = cssHref;
      link.rel = "stylesheet";
      link.type = "text/css";
      document.head.appendChild(link);
    }
  }, []);

  const siteID = useMemo(
    () => Number(localStorage.getItem("SITE_ID") || 0),
    [],
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (currentPage === "checkinSucesso") {
      successScreenTimerRef.current = setTimeout(() => {
        setCurrentPage("inicio");
        setIdentificacao("");
        setAgendamentoSelecionado(null);
        setLocalAtendimento(null);
      }, 30000);

      return () => {
        if (successScreenTimerRef.current) {
          clearTimeout(successScreenTimerRef.current);
        }
      };
    }
  }, [currentPage]);

  const handleVoltarInicio = () => {
    if (successScreenTimerRef.current) {
      clearTimeout(successScreenTimerRef.current);
    }
    setCurrentPage("inicio");
    setIdentificacao("");
    setAgendamentoSelecionado(null);
    setLocalAtendimento(null);
  };

  // Busca o agendamento com base na identificação fornecida
  const buscarAgendamento = async () => {
    if (identificacao.length < 7) {
      toast.error(
        "Por favor, digite uma CNH válida (11 dígitos) ou placa de veículo (mínimo 7 caracteres)",
      );
      return;
    }
    setLoading(true);
    try {
      const tipoDetectado = detectarTipoIdentificacao(identificacao);
      if (!tipoDetectado) {
        toast.error(
          "Formato inválido. Digite uma CNH (11 dígitos) ou placa de veículo",
        );
        setLoading(false);
        return;
      }

      let identificadorEnvio = "";
      if (tipoDetectado.tipo === "cnh") {
        identificadorEnvio = identificacao.replace(/\D/g, "");
      } else {
        identificadorEnvio = identificacao.toUpperCase();
      }

      const response = await api.get(`/Agendamento/porIdentificador`, {
        params: {
          tipo: tipoDetectado.tipo,
          identificador: identificadorEnvio,
          idcSite: String(siteID),
          idcEmpresa: String(idEmpresa),
          intervaloHoras: 40000, 
          includes: "ordens,veiculo,motorista",
        },
      });

      console.log(response);
      if (response.status == 204) {
        toast.error(
          "Não foi encontrado nenhum agendamento para esta identificação.",
        );
        setLoading(false);
        return;
      }
      const agendamento = response.data;

      if (
        agendamento.situacaoAgendamento === 5 ||
        agendamento.situacaoAgendamento === 3
      ) {
        toast.error("Este agendamento já foi finalizado ou cancelado");
        setLoading(false);
        return;
      }
      if (agendamento.situacaoAgendamento === 4) {
        toast.warn("Este agendamento já está em atendimento.");
        setLoading(false);
        return;
      }

      setAgendamentoSelecionado(agendamento);
      setCurrentPage("confirmacao");
      toast.success(
        `Agendamento encontrado por ${tipoDetectado.tipo.toUpperCase()}!`,
      );
    } catch (error) {
      toast.error(
        "Erro ao buscar agendamento. Tente novamente ou contate o suporte.",
      );
      console.error(
        "API Error ao buscar agendamento:",
        typeof error === "object" && error !== null && "response" in error
          ? (error as any).response?.data
          : (error as any)?.message,
      );
    }
    setLoading(false);
  };

  // Realiza o check-in do agendamento selecionado
  const handleCheckIn = async () => {
    if (!agendamentoSelecionado) return;
    setLoading(true);
    try {
      const response = await api.post(
        `/Agendamento/${agendamentoSelecionado.idcAgendamento}/Chegada`,
      );
      setLocalAtendimento(response.data.localEscolhido);
      toast.success("Check-in realizado com sucesso!");
      setCurrentPage("checkinSucesso");
    } catch (error) {
      toast.error(
        "Erro ao confirmar check-in. Tente novamente ou contate o suporte.",
      );
      console.error("Check-in error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Renderiza a página atual com base no estado
  const renderPage = () => {
    switch (currentPage) {
      case "inicio":
        return (
          <PaginaInicio
            currentTime={currentTime}
            setCurrentPage={setCurrentPage}
          />
        );
      case "identificacao":
        return (
          <PaginaIdentificacao
            currentTime={currentTime}
            handleVoltarInicio={handleVoltarInicio}
            identificacao={identificacao}
            setIdentificacao={setIdentificacao}
            buscarAgendamento={buscarAgendamento}
            loading={loading}
          />
        );
      case "confirmacao":
        return (
          <PaginaConfirmacao
            currentTime={currentTime}
            setCurrentPage={setCurrentPage}
            agendamentoSelecionado={agendamentoSelecionado}
            handleCheckIn={handleCheckIn}
            loading={loading}
            //handleVoltarInicio={handleVoltarInicio}
          />
        );
      case "checkinSucesso":
        return (
          <PaginaCheckinSucesso
            localAtendimento={localAtendimento}
            handleVoltarInicio={handleVoltarInicio}
          />
        );
      default:
        return (
          <PaginaInicio
            currentTime={currentTime}
            setCurrentPage={setCurrentPage}
          />
        );
    }
  };

  return (
    <>
      {renderPage()}
      <ToastContainer
        position="top-center"
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
        toastStyle={{
          borderRadius: "15px",
          fontSize: "16px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
        }}
      />
    </>
  );
};

export default App;
