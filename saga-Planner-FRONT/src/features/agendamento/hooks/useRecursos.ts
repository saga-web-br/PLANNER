import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import * as agendamentoApi from "../api";
import { mensagemDeErro } from "../erro";
import type { ITransportadora, IVeiculo, Motorista, Sessao } from "../types";

/** Transportadora, veículo e motorista escolhidos para o agendamento. */
export function useRecursos(sessao: Sessao, transportadoras: ITransportadora[]) {
  const transportadoraFixa = sessao.idTransportadora !== null;

  const [transportadora, setTransportadora] = useState<ITransportadora | null>(null);
  const [veiculos, setVeiculos] = useState<IVeiculo[]>([]);
  const [carregandoVeiculos, setCarregandoVeiculos] = useState(false);
  const [veiculo, setVeiculo] = useState<IVeiculo | null>(null);
  const [motorista, setMotorista] = useState<Motorista | null>(null);

  // Perfil transportadora: a sua é a única possível.
  useEffect(() => {
    if (!transportadoraFixa) return;
    setTransportadora(
      transportadoras.find((t) => t.idcTransportadora === sessao.idTransportadora) ?? null,
    );
  }, [transportadoraFixa, transportadoras, sessao.idTransportadora]);

  const idcTransportadora = transportadora?.idcTransportadora ?? null;

  const recarregarVeiculos = useCallback(async () => {
    if (!idcTransportadora) {
      setVeiculos([]);
      return;
    }
    setCarregandoVeiculos(true);
    try {
      setVeiculos(await agendamentoApi.listarVeiculos(idcTransportadora, sessao.idEmpresa));
    } catch (erro) {
      setVeiculos([]);
      toast.error(mensagemDeErro(erro, "Erro ao carregar veículos."));
    } finally {
      setCarregandoVeiculos(false);
    }
  }, [idcTransportadora, sessao.idEmpresa]);

  useEffect(() => {
    setVeiculo(null);
    recarregarVeiculos();
  }, [recarregarVeiculos]);

  return {
    transportadoraFixa,
    transportadora,
    selecionarTransportadora: setTransportadora,
    veiculos,
    carregandoVeiculos,
    veiculo,
    selecionarVeiculo: setVeiculo,
    motorista,
    selecionarMotorista: setMotorista,
    recarregarVeiculos,
  };
}
