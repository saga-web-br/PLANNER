import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";
import * as agendamentoApi from "../api";
import { mensagemDeErro } from "../erro";
import { paraParametros, type FiltrosPedidos } from "../filtros";
import type { Ordem, TipoOperacao } from "../types";

export const OPCOES_POR_PAGINA = [15, 25, 50] as const;

interface Parametros {
  idcSite: number;
  idcTransportadora: number | null;
  tipo: TipoOperacao;
  filtros: FiltrosPedidos;
}

/** Ordens pendentes da transportadora. Filtro, ordenação e paginação são todos feitos pela API. */
export function useOrdensPendentes({ idcSite, idcTransportadora, tipo, filtros }: Parametros) {
  const [pagina, setPagina] = useState(0);
  const [porPagina, setPorPagina] = useState<number>(OPCOES_POR_PAGINA[0]);
  const [ordens, setOrdens] = useState<Ordem[]>([]);
  const [total, setTotal] = useState(0);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(false);
  const requisicao = useRef(0);

  const parametrosFiltro = useMemo(() => paraParametros(filtros), [filtros]);

  // Qualquer mudança de critério volta para a primeira página.
  useEffect(() => {
    setPagina(0);
  }, [idcTransportadora, tipo, parametrosFiltro]);

  useEffect(() => {
    setBusca("");
  }, [idcTransportadora]);

  const carregar = useCallback(async () => {
    if (!idcTransportadora) {
      setOrdens([]);
      setTotal(0);
      return;
    }
    const id = ++requisicao.current;
    setCarregando(true);
    try {
      const resultado = await agendamentoApi.listarOrdensPendentes({
        idcSite,
        idcTransportadora,
        tipoOperacao: tipo,
        pagina: pagina + 1,
        quantidade: porPagina,
        numero: busca,
        filtros: parametrosFiltro,
      });
      if (id !== requisicao.current) return;
      setOrdens(resultado.ordens);
      setTotal(resultado.total);
    } catch (erro) {
      if (id !== requisicao.current) return;
      setOrdens([]);
      setTotal(0);
      toast.error(mensagemDeErro(erro, "Erro ao carregar pedidos pendentes."));
    } finally {
      if (id === requisicao.current) setCarregando(false);
    }
  }, [idcSite, idcTransportadora, tipo, pagina, porPagina, busca, parametrosFiltro]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const buscar = useCallback((termo: string) => {
    setBusca(termo.trim());
    setPagina(0);
  }, []);

  const alterarPorPagina = useCallback((quantidade: number) => {
    setPorPagina(quantidade);
    setPagina(0);
  }, []);

  return {
    ordens,
    total,
    pagina,
    porPagina,
    totalPaginas: Math.max(1, Math.ceil(total / porPagina)),
    busca,
    carregando,
    irParaPagina: setPagina,
    alterarPorPagina,
    buscar,
    recarregar: carregar,
  };
}
