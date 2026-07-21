import React, { useState, useEffect } from "react";
import "./Navbar.css";
import { FaUser, FaChevronDown, FaChevronUp } from "react-icons/fa";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  getNomeSite,
  nomeEmpresa,
  nomeUsuario,
  idTipoUsuario,
} from "../../services/globals";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ReactCountryFlag from "react-country-flag";
import i18n from "../../i18n";
import { useTranslation } from "react-i18next";

const Navbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [aberto, setAberto] = useState(location.pathname === "/");
  const [submenuAberto, setSubmenuAberto] = useState(false);
  const [submenuAbertoAgendamento, setSubmenuAbertoAgendamento] =
    useState(false);
  const [submenuAbertoServicos, setSubmenuAbertoServicos] = useState(false);
  const [submenuAbertoRelatorio, setSubmenuAbertoRelatorio] = useState(false);
  const [submenuAbertoConfiguracoes, setSubmenuAbertoConfiguracoes] =
    useState(false);

  useEffect(() => {
    // Submenu Cadastros
    if (
      location.pathname.startsWith("/sites") ||
      location.pathname.startsWith("/locais") ||
      location.pathname.startsWith("/motoristas") ||
      location.pathname.startsWith("/veiculos") ||
      location.pathname.startsWith("/usuarios") ||
      location.pathname.startsWith("/transportadoras") ||
      location.pathname.startsWith("/rotas") ||
      location.pathname.startsWith("/tipoveiculos") ||
      location.pathname.startsWith("/modeloveiculos") ||
      location.pathname.startsWith("/checklist")
    ) {
      setSubmenuAberto(true);
    } else {
      setSubmenuAberto(false);
    }

    // Submenu Agendamento
    if (
      location.pathname.startsWith("/ordens") ||
      location.pathname.startsWith("/agendamentos") ||
      location.pathname.startsWith("/gerenciar-agendamentos") ||
      location.pathname.startsWith("/patio")
    ) {
      setSubmenuAbertoAgendamento(true);
    } else {
      setSubmenuAbertoAgendamento(false);
    }

    // Submenu Serviços
    if (location.pathname.startsWith("/servicos")) {
      setSubmenuAbertoServicos(true);
    } else {
      setSubmenuAbertoServicos(false);
    }

    // Submenu Relatório
    if (
      location.pathname.startsWith("/relatorioAgendamento") ||
      location.pathname.startsWith("/relatorioHistoricoAgendamento") ||
      location.pathname.startsWith("/indicadoresDiarios")
    ) {
      setSubmenuAbertoRelatorio(true);
    } else {
      setSubmenuAbertoRelatorio(false);
    }

    // Submenu Configuracoes
    if (location.pathname.startsWith("/configuracoes")) {
      setSubmenuAbertoConfiguracoes(true);
    } else {
      setSubmenuAbertoConfiguracoes(false);
    }
  }, [location.pathname]);

  const toggleNavbar = () => {
    setAberto((prev) => {
      const novoEstado = !prev;
      if (!novoEstado) {
        // Fechando todos os submenus ao retrair
        setSubmenuAberto(false);
        setSubmenuAbertoAgendamento(false);
        setSubmenuAbertoServicos(false);
        setSubmenuAbertoRelatorio(false);
        setSubmenuAbertoConfiguracoes(false);
      }
      return novoEstado;
    });
  };

  const toggleSubmenu = () => {
    setSubmenuAberto((prev) => {
      const novo = !prev;
      if (novo) {
        setSubmenuAbertoAgendamento(false);
        setSubmenuAbertoRelatorio(false);
        setSubmenuAbertoConfiguracoes(false);
      }
      return novo;
    });
  };

  const toggleSubmenuAgendamentos = () => {
    setSubmenuAbertoAgendamento((prev) => {
      const novo = !prev;
      if (novo) {
        setSubmenuAberto(false);
        setSubmenuAbertoServicos(false);
        setSubmenuAbertoRelatorio(false);
        setSubmenuAbertoConfiguracoes(false);
      }
      return novo;
    });
  };

  const toggleSubmenuServicos = () => {
    setSubmenuAbertoServicos((prev) => {
      const novo = !prev;
      if (novo) {
        setSubmenuAberto(false);
        setSubmenuAbertoAgendamento(false);
        setSubmenuAbertoRelatorio(false);
        setSubmenuAbertoConfiguracoes(false);
      }
      return novo;
    });
  };

  const toggleSubmenuRelatorio = () => {
    setSubmenuAbertoRelatorio((prev) => {
      const novo = !prev;
      if (novo) {
        setSubmenuAberto(false);
        setSubmenuAbertoAgendamento(false);
        setSubmenuAbertoServicos(false);
        setSubmenuAbertoConfiguracoes(false);
      }
      return novo;
    });
  };

  const toggleSubmenuConfiguracoes = () => {
    setSubmenuAbertoConfiguracoes((prev) => {
      const novo = !prev;
      if (novo) {
        setSubmenuAberto(false);
        setSubmenuAbertoAgendamento(false);
        setSubmenuAbertoServicos(false);
        setSubmenuAbertoRelatorio(false);
      }
      return novo;
    });
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/signIn");
  };

  useEffect(() => {
    if (!aberto) {
      setSubmenuAberto(false);
      setSubmenuAbertoAgendamento(false);
      setSubmenuAbertoServicos(false);
      setSubmenuAbertoRelatorio(false);
      setSubmenuAbertoConfiguracoes(false);
    }
  }, [location.pathname, aberto]);

  return (
    <div className={`navbar-container ${aberto ? "aberto" : "fechado"}`}>
      <button className="toggle-button" onClick={toggleNavbar}>
        {aberto ? "←" : "→"}
      </button>

      <img
        src="assets/logo-saga-tecnologia.png"
        alt="Saga Tecnologia"
        style={{ maxWidth: "50%", marginLeft: 10, marginTop: -30 }}
      />

      {aberto && (
        <div className="navbar-header">
          <h4 className="title">{nomeEmpresa}</h4>
          <p className="subtitle">
            {getNomeSite() || t("nenhum_site_selecionado")}
          </p>
          <div className="welcome">
            <FaUser className="icon-user" />
            <span>
              {t("bem_vindo")}, {nomeUsuario} -{" "}
              {idTipoUsuario === 1 ? t("administrador") : t("transportador")}
            </span>
          </div>
          <hr />
        </div>
      )}

      <ul className="menu">
        <Link to="/" style={{ textDecoration: "none", color: "inherit" }}>
          <li className={location.pathname === "/" ? "ativo" : ""}>
            <span className="icon">🏠</span>
            {aberto && <span className="text">{t("dashboard")}</span>}
          </li>
        </Link>

        {idTipoUsuario === 1 && (
          <>
            <li
              className="submenu-header"
              onClick={toggleSubmenu}
              style={{ marginTop: -14 }}
            >
              <span className="icon">📂</span>
              {aberto && <span className="text">{t("cadastros")}</span>}
              {aberto &&
                (submenuAberto ? (
                  <FaChevronUp size={14} style={{ marginLeft: "auto" }} />
                ) : (
                  <FaChevronDown size={14} style={{ marginLeft: "auto" }} />
                ))}
            </li>
            {submenuAberto && (
              <ul className={`submenu ${!aberto ? "popup" : ""}`}>
                <Link
                  to="/usuarios"
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <li
                    className={
                      location.pathname.startsWith("/usuarios") ? "ativo" : ""
                    }
                  >
                    <span className="text" style={{ fontSize: 14 }}>
                      {t("usuarios")}
                    </span>
                  </li>
                </Link>

                <Link
                  to="/sites"
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <li
                    className={
                      location.pathname.startsWith("/sites") ? "ativo" : ""
                    }
                  >
                    <span className="text" style={{ fontSize: 14 }}>
                      {t("sites")}
                    </span>
                  </li>
                </Link>
                <Link
                  to="/locais"
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <li
                    className={
                      location.pathname.startsWith("/locais") ? "ativo" : ""
                    }
                  >
                    <span className="text" style={{ fontSize: 14 }}>
                      {t("locais")}
                    </span>
                  </li>
                </Link>
                <Link
                  to="/fluxo-operacao"
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <li
                    className={
                      location.pathname.startsWith("/fluxo-operacao")
                        ? "ativo"
                        : ""
                    }
                  >
                    <span className="text" style={{ fontSize: 14 }}>
                      {t("fluxoOperacoes")}
                    </span>
                  </li>
                </Link>
                <Link
                  to="/transportadoras"
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <li
                    className={
                      location.pathname.startsWith("/transportadoras")
                        ? "ativo"
                        : ""
                    }
                  >
                    <span className="text" style={{ fontSize: 14 }}>
                      {t("transportadoras")}
                    </span>
                  </li>
                </Link>
                <Link
                  to="/motoristas"
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <li
                    className={
                      location.pathname.startsWith("/motoristas") ? "ativo" : ""
                    }
                  >
                    <span className="text" style={{ fontSize: 14 }}>
                      {t("motoristas")}
                    </span>
                  </li>
                </Link>
                <Link
                  to="/veiculos"
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <li
                    className={
                      location.pathname.startsWith("/veiculos") ? "ativo" : ""
                    }
                  >
                    <span className="text" style={{ fontSize: 14 }}>
                      {t("veiculos")}
                    </span>
                  </li>
                </Link>

                <Link
                  to="/modeloveiculos"
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <li
                    className={
                      location.pathname.startsWith("/modeloveiculos")
                        ? "ativo"
                        : ""
                    }
                  >
                    <span className="text" style={{ fontSize: 14 }}>
                      {t("modeloveiculos")}
                    </span>
                  </li>
                </Link>

                <Link
                  to="/rotas"
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <li
                    className={
                      location.pathname.startsWith("/rotas") ? "ativo" : ""
                    }
                  >
                    <span className="text" style={{ fontSize: 14 }}>
                      {t("rotas")}
                    </span>
                  </li>
                </Link>
                <Link
                  to="/checklist"
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <li
                    className={
                      location.pathname.startsWith("/checklist") ? "ativo" : ""
                    }
                  >
                    <span className="text" style={{ fontSize: 14 }}>
                      {t("Checklist")}
                    </span>
                  </li>
                </Link>
              </ul>
            )}
          </>
        )}

        <Link
          to="/portaria"
          style={{ textDecoration: "none", color: "inherit" }}
        >
          <li
            className={location.pathname.startsWith("/portaria") ? "ativo" : ""}
            style={{ marginTop: -14 }}
          >
            <span className="icon">👮</span>
            {aberto && <span className="text">{t("portaria")}</span>}
          </li>
        </Link>

        <li
          className="submenu-header"
          onClick={toggleSubmenuAgendamentos}
          style={{ marginTop: -14 }}
        >
          <span className="icon">📆</span>
          {aberto && <span className="text">{t("agendamento")}</span>}
          {aberto &&
            (submenuAbertoAgendamento ? (
              <FaChevronUp size={14} style={{ marginLeft: "auto" }} />
            ) : (
              <FaChevronDown size={14} style={{ marginLeft: "auto" }} />
            ))}
        </li>
        {submenuAbertoAgendamento && (
          <ul className={`submenu ${!aberto ? "popup" : ""}`}>
            {idTipoUsuario === 1 && (
              <Link
                to="/ordens"
                style={{ textDecoration: "none", color: "inherit" }}
              >
                <li
                  className={
                    location.pathname.startsWith("/ordens") ? "ativo" : ""
                  }
                >
                  <span className="text">{t("pedidos")}</span>
                </li>
              </Link>
            )}

            <Link
              to="/agendamentos"
              style={{ textDecoration: "none", color: "inherit" }}
            >
              <li
                className={
                  location.pathname.startsWith("/agendamentos") ? "ativo" : ""
                }
              >
                <span className="text">{t("agendar")}</span>
              </li>
            </Link>
            <Link
              to="/gerenciar-agendamentos"
              style={{ textDecoration: "none", color: "inherit" }}
            >
              <li
                className={
                  location.pathname.startsWith("/gerenciar-agendamentos")
                    ? "ativo"
                    : ""
                }
              >
                <span className="text">{t("agendamentos")}</span>
              </li>
            </Link>
            {idTipoUsuario === 1 && (
              <Link
                to="/patio"
                style={{ textDecoration: "none", color: "inherit" }}
              >
                <li
                  className={
                    location.pathname.startsWith("/patio") ? "ativo" : ""
                  }
                >
                  <span className="text">{t("patio")}</span>
                </li>
              </Link>
            )}
          </ul>
        )}

        <li
          className="submenu-header"
          onClick={toggleSubmenuServicos}
          style={{ marginTop: -14 }}
        >
          <span className="icon">🔧</span>
          {aberto && <span className="text">{t("servicos")}</span>}
          {aberto &&
            (submenuAbertoServicos ? (
              <FaChevronUp size={14} style={{ marginLeft: "auto" }} />
            ) : (
              <FaChevronDown size={14} style={{ marginLeft: "auto" }} />
            ))}
        </li>
        {submenuAbertoServicos && (
          <ul className={`submenu ${!aberto ? "popup" : ""}`}>
            <Link
              to="/servicos/atendimento"
              style={{ textDecoration: "none", color: "inherit" }}
            >
              <li
                className={
                  location.pathname.startsWith("/servicos/atendimento")
                    ? "ativo"
                    : ""
                }
              >
                <span className="text">{t("atendimento")}</span>
              </li>
            </Link>
          </ul>
        )}

        {idTipoUsuario === 1 && (
          <>
            <li
              className="submenu-header"
              onClick={toggleSubmenuRelatorio}
              style={{ marginTop: -14 }}
            >
              <span className="icon">📄</span>
              {aberto && <span className="text">{t("relatario")}</span>}
              {aberto &&
                (submenuAbertoRelatorio ? (
                  <FaChevronUp size={14} style={{ marginLeft: "auto" }} />
                ) : (
                  <FaChevronDown size={14} style={{ marginLeft: "auto" }} />
                ))}
            </li>
            {submenuAbertoRelatorio && (
              <ul className={`submenu ${!aberto ? "popup" : ""}`}>
                <Link
                  to="/relatorioAgendamento"
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <li
                    className={
                      location.pathname.startsWith("/relatorioAgendamento")
                        ? "ativo"
                        : ""
                    }
                  >
                    <span className="text" style={{ fontSize: 14 }}>
                      {t("relatorioAgendamento")}
                    </span>
                  </li>
                </Link>

                <Link
                  to="/relatorioHistoricoAgendamento"
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <li
                    className={
                      location.pathname.startsWith(
                        "/relatorioHistoricoAgendamento",
                      )
                        ? "ativo"
                        : ""
                    }
                  >
                    <span className="text" style={{ fontSize: 14 }}>
                      {t("relatorioHistoricoAgendamento")}
                    </span>
                  </li>
                </Link>
                <Link
                  to="/indicadoresDiarios"
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <li
                    className={
                      location.pathname.startsWith("/IndicadoresDiarios")
                        ? "ativo"
                        : ""
                    }
                  >
                    <span className="text" style={{ fontSize: 14 }}>
                      {t("Indicadores Diários")}
                    </span>
                  </li>
                </Link>
                <Link
                  to="/ordensAbertas"
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <li
                    className={
                      location.pathname.startsWith("/Ordens Abertas")
                        ? "ativo"
                        : ""
                    }
                  >
                    <span className="text" style={{ fontSize: 14 }}>
                      {t("Ordens Abertas")}
                    </span>
                  </li>
                </Link>
              </ul>
            )}

            <li
              className="submenu-header"
              onClick={toggleSubmenuConfiguracoes}
              style={{ marginTop: -14 }}
            >
              <span className="icon">🔧</span>
              {aberto && <span className="text">{t("configuracoes")}</span>}
              {aberto &&
                (submenuAbertoConfiguracoes ? (
                  <FaChevronUp size={14} style={{ marginLeft: "auto" }} />
                ) : (
                  <FaChevronDown size={14} style={{ marginLeft: "auto" }} />
                ))}
            </li>
            {submenuAbertoConfiguracoes && (
              <ul className={`submenu ${!aberto ? "popup" : ""}`}>
                <Link
                  to="/configuracoes/mensagens-whatsapp"
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <li
                    className={
                      location.pathname.startsWith(
                        "/configuracoes/mensagens-whatsapp",
                      )
                        ? "ativo"
                        : ""
                    }
                  >
                    <span className="text" style={{ fontSize: 14 }}>
                      {t("Mensagens do Whatsapp")}
                    </span>
                  </li>
                </Link>
              </ul>
            )}

            <Link
              to="/totem"
              style={{ textDecoration: "none", color: "inherit" }}
            >
              <li
                className={
                  location.pathname.startsWith("/totem") ? "ativo" : ""
                }
                style={{ marginTop: -14 }}
              >
                <span className="icon">🖥️</span>
                {aberto && <span className="text">{t("totem")}</span>}
              </li>
            </Link>
          </>
        )}

        <li onClick={handleLogout} style={{ cursor: "pointer" }}>
          <span className="icon">🚪</span>
          {aberto && <span className="text">{t("sair")}</span>}
        </li>
      </ul>

      {/* Botões de idioma */}
      <Box
        display="flex"
        flexDirection={aberto ? "row" : "column"}
        justifyContent="center"
        alignItems="center"
        gap={1}
        sx={{
          padding: 1,
          borderTop: "1px solid #ddd",
          backgroundColor: "#333",
        }}
      >
        <Button
          onClick={() => i18n.changeLanguage("pt-BR")}
          sx={{ color: "white" }}
        >
          <ReactCountryFlag
            countryCode="BR"
            svg
            style={{ width: "2em", height: "2em" }}
          />
          {aberto && " PT-BR"}
        </Button>
        <Button
          onClick={() => i18n.changeLanguage("en")}
          sx={{ color: "white" }}
        >
          <ReactCountryFlag
            countryCode="US"
            svg
            style={{ width: "2em", height: "2em" }}
          />
          {aberto && " EN"}
        </Button>
      </Box>
    </div>
  );
};

export default Navbar;
