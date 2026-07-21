/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import {
  BodyModal,
  FooterModal,
  HeaderModal,
  Modal,
} from "../components/Modal";
import { Input } from "../components/Input";
import { Button } from "reactstrap";
import { useNavigate } from "react-router-dom";
import "../index.css";
import api from "../services/api";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

const SignInPage = () => {
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [error, setError] = useState("");
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  // Estados para troca de senha
  const [userName, setUserName] = useState("");
  const [senhaAtual, setSenhaAtual] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmaNovaSenha, setConfirmaNovaSenha] = useState("");
  const [changePassError, setChangePassError] = useState("");
  const [changePassSuccess, setChangePassSuccess] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const response = await api.post("/Auth/login", {
        email: usuario,
        password: senha,
      });

      if (!response) {
        throw new Error("Usuário ou senha inválidos");
      }

      const responseUser = await api.get("/Usuario/listar-usuario", {
        params: { codigoUsuario: usuario },
      });
      console.log("usuario id = " + response.data.user)
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("NOMEUSUARIO", responseUser.data.nomeUsuario);
      localStorage.setItem("TIPOUSUARIO", responseUser.data.idcTipoUsuario);
      localStorage.setItem("USUARIOID", String(response.data.user));
      localStorage.setItem("ID_EMPRESA", String(responseUser.data.idcEmpresa));
      localStorage.setItem(
        "ID_TRANSPORTADORA",
        String(responseUser.data.idcTransportadora)
      );
      localStorage.setItem(
        "NOME_EMPRESA",
        String(responseUser.data.nomeEmpresa)
      );
      localStorage.setItem(
        "IDC_TRANSPORTADORA",
        String(responseUser.data.idcTransportadora)
      );

      navigate("/");
      window.location.reload();
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "Erro no login");
    }
  };

  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangePassError("");
    setChangePassSuccess("");

    if (!userName) {
      setChangePassError("Informe seu e-mail para recuperação.");
      return;
    }

    if (!senhaAtual) {
      setChangePassError("Informe a senha atual.");
      return;
    }

    if (!novaSenha) {
      setChangePassError("Informe a nova senha.");
      return;
    }

    if (novaSenha !== confirmaNovaSenha) {
      setChangePassError("A nova senha e a confirmação não coincidem.");
      return;
    }

    try {
      const response = await api.put(`/Usuario/${userName}/senha`, {
        codigoUsuario: userName,
        currentPassword: senhaAtual,
        newPassword: novaSenha,
      });

      toast.success(response.data.message);
      setTimeout(() => {
        setShowChangePasswordModal(false);
        setUserName("");
        setSenhaAtual("");
        setNovaSenha("");
        setConfirmaNovaSenha("");
        setChangePassSuccess("");
      }, 2000);
    } catch (err: any) {
      setChangePassError(
        err.response?.data?.message || "Erro ao alterar senha."
      );
    }
  };

  return (
    <div
      style={{
        position: "relative",
        minHeight: "100vh",
        backgroundImage: "url(assets/background-login-saga.jpg)",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        boxShadow: "inset 0 -150px 100px -50px rgba(0,0,0,0.7)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-start",
          paddingTop: "10vh",
        }}
      >
        <Modal
          isOpen={true}
          centered={true}
          fade={false}
          size="sm"
          backdrop={false}
          className="login-modal"
          style={{ marginTop: "-25px" }}
        >
          <HeaderModal>
            <img
              src="assets/logo-saga-tecnologia.png"
              alt="Saga Tecnologia"
              style={{ maxWidth: "100%" }}
            />
          </HeaderModal>

          <form onSubmit={handleSubmit}>
            <BodyModal>
              <Input
                name="usuario"
                type="text"
                required
                placeholder="Usuário"
                style={{ marginBottom: "15px" }}
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
              />
              <div style={{ position: "relative", width: "100%" }}>
  <Input
    name="senha"
    type={showPassword ? "text" : "password"}
    required
    placeholder="Senha"
    value={senha}
    onChange={(e) => setSenha(e.target.value)}
    style={{ paddingRight: "40px" }}
  />
  <span
    onClick={() => setShowPassword(!showPassword)}
    style={{
      position: "absolute",
      right: "10px",
      top: "65%",
      transform: "translateY(-50%)",
      cursor: "pointer",
      color: "#666",
    }}
  >
    {showPassword ? <VisibilityOff /> : <Visibility />}
  </span>
</div>


              {error && (
                <div style={{ color: "red", marginTop: "10px" }}>{error}</div>
              )}
            </BodyModal>

            <FooterModal>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  width: "100%",
                  gap: "15px",
                }}
              >
                <Button color="dark" type="submit" style={{ width: "100%" }}>
                  Entrar
                </Button>
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    setShowChangePasswordModal(true);
                    setChangePassError("");
                    setChangePassSuccess("");
                    setUserName(usuario);
                  }}
                  style={{
                    display: "flex",
                    color: "white",
                    textDecoration: "underline",
                    fontStyle: "italic",
                    cursor: "pointer",
                  }}
                >
                  Mudar Senha
                </a>
              </div>
            </FooterModal>
          </form>
        </Modal>
      </div>

      {/* Modal Trocar Senha */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.3 }}
      >
        <Modal
          isOpen={showChangePasswordModal}
          centered={true}
          fade={false}
          size="sm"
          backdrop={true}
          className="change-password-modal"
        >
          <HeaderModal>
            <h5>Trocar Senha</h5>
          </HeaderModal>

          <form onSubmit={handleChangePasswordSubmit}>
            <BodyModal>
              <Input
                name="codigo"
                type="text"
                required
                placeholder="Username"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                style={{ marginBottom: "10px" }}
              />
              <Input
                name="senhaAtual"
                type="password"
                required
                placeholder="Senha Atual"
                value={senhaAtual}
                onChange={(e) => setSenhaAtual(e.target.value)}
                style={{ marginBottom: "10px" }}
              />
              <Input
                name="novaSenha"
                type="password"
                required
                placeholder="Nova Senha"
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                style={{ marginBottom: "10px" }}
              />
              <Input
                name="confirmaNovaSenha"
                type="password"
                required
                placeholder="Confirme a Nova Senha"
                value={confirmaNovaSenha}
                onChange={(e) => setConfirmaNovaSenha(e.target.value)}
                style={{ marginBottom: "10px" }}
              />

              {changePassError && (
                <div style={{ color: "red", marginTop: "10px" }}>
                  {changePassError}
                </div>
              )}
              {changePassSuccess && (
                <div style={{ color: "green", marginTop: "10px" }}>
                  {changePassSuccess}
                </div>
              )}
            </BodyModal>

            <FooterModal>
              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  justifyContent: "flex-end",
                }}
              >
                <Button
                  color="secondary"
                  onClick={() => setShowChangePasswordModal(false)}
                  type="button"
                >
                  Cancelar
                </Button>
                <Button color="primary" type="submit">
                  Alterar
                </Button>
              </div>
            </FooterModal>
          </form>
        </Modal>
      </motion.div>
      {/* Rodapé */}
      <div
        style={{
          position: "fixed",
          bottom: "0px",
          left: "0",
          right: "0",
          textAlign: "center",
          color: "rgba(255,255,255,0.7)",
          fontSize: "0.9rem",
          padding: "10px",
          backgroundColor: "rgba(0,0,0,0.3)",
        }}
      >
        © {new Date().getFullYear()} SAGA Tecnologia. Todos os direitos
        reservados.
      </div>
    </div>
  );
};

export default SignInPage;
