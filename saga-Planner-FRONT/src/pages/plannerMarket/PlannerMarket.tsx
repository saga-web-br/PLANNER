import React, { useState } from "react";
import "./PlannerMarket.css";

export const PlannerForm = () => {
  const [formData, setFormData] = useState({
    empresa: "",
    nome: "",
    telefone: "",
    email: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
  
    const numeroWhatsapp = "5531993153709";
    const mensagem = `Olá!! Gostaria de solicitar uma apresentação detalhada do SAGA PLANNER.
    Empresa: ${formData.empresa}
    Nome: ${formData.nome}
    Telefone: ${formData.telefone}
    Email: ${formData.email}`;
    const url = `https://wa.me/${numeroWhatsapp}?text=${encodeURIComponent(mensagem)}`;
  
    // abre o WhatsApp
    window.open(url, "_blank");
    const link = document.createElement("a");
    link.href = "/SAGA_PLANNER.pdf";
    link.download = "SAGA_PLANNER.pdf";
    link.click();
  };

  return (
    <div className="planner-market">
    <div className="container">
      <div className="title">
        <h2>
        CHEGOU O <span className="yellow">SAGA PLANNER</span>
        <span className="badge">NOVO</span>
        </h2>
       
      </div>
      <p>
        O sistema completo da <span className="yellow">SAGA</span> chegou!
        Gerencie agendamentos de carga e descarga, controle de pátio e otimize
        toda sua operação logística.
      </p>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="empresa"
          placeholder="Empresa"
          value={formData.empresa}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="nome"
          placeholder="Nome"
          value={formData.nome}
          onChange={handleChange}
          required
        />
        <input
          type="tel"
          name="telefone"
          placeholder="Telefone"
          value={formData.telefone}
          onChange={handleChange}
          required
        />
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          required
        />
        <button type="submit">QUERO O MEU PLANNER</button>
      </form>
    </div>
    </div>
  );
};

