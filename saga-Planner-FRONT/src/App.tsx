import { createTheme, ThemeProvider } from "@mui/material/styles";
import Layout from "../src/pages/Layout";
import "bootstrap/dist/css/bootstrap.min.css";
import HomePage from "../src/pages/HomePage";
import { Routes, Route, Navigate } from "react-router-dom";
import UsuariosPage from "./pages/cadastros/usuarios/UsuariosPage";
import MotoristasPage from "./pages/cadastros/motoristas/MotoristasPage";
import VeiculosPage from "./pages/cadastros/veiculos/VeiculosPage";
// A tela legada (pages/agendamento/AgendamentoPage) segue no código, mas sem rota: /agendamentos usa a nova.
import Agendamento2Page from "./pages/agendamento2/Agendamento2Page";
import RelatorioAgendamento from "./pages/relatorioagendamento/RelatorioAgendamento";
import SignInPage from "./modules/SignInPage";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ProtectedRoute from "./contexts/protectedRoute";
import TotemPage from "./pages/totem/TotemPage";
import GerenciamentoPatio from "./pages/gerenciarpatio/GerenciamentoPatio";
import PaginaChamadas from "./pages/totem/ChamadasPage";
import TransportadoraPage from "./pages/cadastros/transportadoras/TransportadoraPage";
import TestPage from "./pages/teste";
import RotaPage from "./pages/cadastros/rotas/RotaPage";
import OrdensPage from "./pages/cadastros/ordens/OrdensPage";
import SitesPage from "./pages/cadastros/sites/SitesPage";
import LocaisPage from "./pages/cadastros/locais/LocaisPage";
import HistoricoAgendamentoPage from "./pages/historicoagendamento/HistoricoAgendamentoPage";
import AgendamentosAbertosPage from "./pages/agendamentosabertos/AgendamentosAbertosPage";
import "./i18n";
import TipoVeiculoPage from "./pages/cadastros/tipoVeiculos/TipoVeiculoPage";
import ModeloVeiculoPage from "./pages/cadastros/modeloVeiculos/ModeloVeiculoPage";
import IndicadoresDiariosPage from "./pages/indicadoresdiarios/IndicadoresDiariosPage";
import PortariaPage from "./pages/portaria/PortariaPage";
import WhatsappPage from "./pages/configuracoes/MensagensWhatsappPage";
import { PlannerForm } from "./pages/plannerMarket/PlannerMarket";
import OrdensAbertasPage from "./pages/ordensabertas/OrdensAbertasPage";
import ServicosPage from "./pages/servicos/atendimento/ServicosPage";
import FluxoOperacaoPage from "./pages/cadastros/fluxo-operacao/FluxoOperacaoPage";
import CheckListPage from "./pages/cadastros/checklist/CheckListPage"

// 🎨 Criando o tema global do MUI
const theme = createTheme({
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          "&:hover": {
            backgroundColor: "#1565c0", // azul mais escuro
            color: "#fff",
          },
          "&:active": {
            backgroundColor: "#0d47a1",
          },
        },
      },
    },
  },
});

function App() {
  return (
    <>
      <div>
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="colored"
        />
      </div>

      {/* ✅ Aplicando o ThemeProvider aqui */}
      <ThemeProvider theme={theme}>
        <Layout>
          <Routes>
            {/* Rotas públicas */}
            <Route path="/signIn" element={<SignInPage />} />
            <Route path="/teste" element={<TestPage />} />
            <Route path="/euqueromeuplanner" element={<PlannerForm />} />
            {/* Rotas protegidas */}
            <Route element={<ProtectedRoute />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/usuarios" element={<UsuariosPage />} />
              <Route path="/motoristas" element={<MotoristasPage />} />
              <Route path="/veiculos" element={<VeiculosPage />} />
              <Route path="/tipoveiculos" element={<TipoVeiculoPage />} />
              <Route path="/modeloveiculos" element={<ModeloVeiculoPage />} />
              <Route path="/rotas" element={<RotaPage />} />
              <Route path="/transportadoras" element={<TransportadoraPage />} />
              <Route path="/agendamentos" element={<Agendamento2Page />} />
              <Route path="/agendamentos2" element={<Navigate to="/agendamentos" replace />} />
              <Route
                path="/gerenciar-agendamentos"
                element={<RelatorioAgendamento />}
              />
              <Route path="/chamadas" element={<PaginaChamadas />} />
              <Route path="/totem" element={<TotemPage />} />
              <Route path="/patio" element={<GerenciamentoPatio />} />
              <Route path="/ordens" element={<OrdensPage />} />
              <Route path="/sites" element={<SitesPage />} />
              <Route path="/locais" element={<LocaisPage />} />
              <Route
                path="/relatorioAgendamento"
                element={<HistoricoAgendamentoPage />}
              />
              <Route
                path="/relatorioHistoricoAgendamento"
                element={<AgendamentosAbertosPage />}
              />
              <Route
                path="/indicadoresDiarios"
                element={<IndicadoresDiariosPage />}
              />
              <Route path="/portaria" element={<PortariaPage />} />
              <Route
                path="/configuracoes/mensagens-whatsapp"
                element={<WhatsappPage />}
              />
              <Route path="/ordensAbertas" element={<OrdensAbertasPage />} />
              <Route path="/servicos/atendimento" element={<ServicosPage />} />
              <Route path="/fluxo-operacao" element={<FluxoOperacaoPage />} />
              <Route path="/checkList" element={<CheckListPage />} />
            </Route>
          </Routes>
        </Layout>
      </ThemeProvider>
    </>
  );
}

export default App;
