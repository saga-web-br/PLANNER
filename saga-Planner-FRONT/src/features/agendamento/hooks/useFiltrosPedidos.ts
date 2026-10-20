import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import * as agendamentoApi from "../api";
import { mensagemDeErro } from "../erro";
import { FILTROS_INICIAIS, contarFiltrosAtivos, type FiltrosPedidos } from "../filtros";
import type { IRota } from "../types";

/** Estado dos filtros da lista de pedidos e as rotas da transportadora para o filtro de rota. */
export function useFiltrosPedidos(idcTransportadora: number | null) {
  const [filtros, setFiltros] = useState<FiltrosPedidos>(FILTROS_INICIAIS);
  const [rotas, setRotas] = useState<IRota[]>([]);

  // Rotas pertencem à transportadora: ao trocar, o filtro de rota não vale mais.
  useEffect(() => {
    setFiltros((atual) => ({ ...atual, rota: FILTROS_INICIAIS.rota }));
    if (!idcTransportadora) {
      setRotas([]);
      return;
    }
    let ativo = true;
    agendamentoApi
      .listarRotasTransportadora(idcTransportadora)
      .then((lista) => ativo && setRotas(lista))
      .catch((erro) => ativo && toast.error(mensagemDeErro(erro, "Erro ao carregar rotas.")));
    return () => {
      ativo = false;
    };
  }, [idcTransportadora]);

  const alterar = useCallback(
    (parcial: Partial<FiltrosPedidos>) => setFiltros((atual) => ({ ...atual, ...parcial })),
    [],
  );

  // Limpa os filtros, mas mantém a ordenação escolhida.
  const limpar = useCallback(
    () => setFiltros((atual) => ({ ...FILTROS_INICIAIS, ordenacao: atual.ordenacao })),
    [],
  );

  return { filtros, alterar, limpar, ativos: contarFiltrosAtivos(filtros), rotas };
}
