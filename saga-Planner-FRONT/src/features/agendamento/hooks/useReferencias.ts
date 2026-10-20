import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import * as agendamentoApi from "../api";
import { mensagemDeErro } from "../erro";
import type { FluxoOperacao, ISite, ITransportadora, Motorista, Sessao } from "../types";

/** Dados de apoio carregados uma vez ao abrir a tela. */
export function useReferencias(sessao: Sessao) {
  const [transportadoras, setTransportadoras] = useState<ITransportadora[]>([]);
  const [site, setSite] = useState<ISite | null>(null);
  const [fluxos, setFluxos] = useState<FluxoOperacao[]>([]);
  const [motoristas, setMotoristas] = useState<Motorista[]>([]);
  const [carregando, setCarregando] = useState(true);

  const recarregarMotoristas = useCallback(async () => {
    try {
      setMotoristas(await agendamentoApi.listarMotoristas(sessao.idEmpresa));
    } catch (erro) {
      toast.error(mensagemDeErro(erro, "Erro ao carregar motoristas."));
    }
  }, [sessao.idEmpresa]);

  useEffect(() => {
    let ativo = true;
    (async () => {
      try {
        const [listaTransportadoras, dadosSite, listaFluxos] = await Promise.all([
          agendamentoApi.listarTransportadoras(sessao.idEmpresa),
          agendamentoApi.buscarSite(sessao.idcSite),
          agendamentoApi.listarFluxosOperacao(sessao.idEmpresa),
        ]);
        if (!ativo) return;
        setTransportadoras(listaTransportadoras);
        setSite(dadosSite);
        setFluxos(listaFluxos);
      } catch (erro) {
        if (ativo) toast.error(mensagemDeErro(erro, "Erro ao carregar dados de referência."));
      } finally {
        if (ativo) setCarregando(false);
      }
    })();
    recarregarMotoristas();
    return () => {
      ativo = false;
    };
  }, [sessao.idEmpresa, sessao.idcSite, recarregarMotoristas]);

  return { transportadoras, site, fluxos, motoristas, recarregarMotoristas, carregando };
}
