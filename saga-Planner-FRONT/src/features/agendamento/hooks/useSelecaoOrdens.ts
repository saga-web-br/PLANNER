import { useCallback, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { mensagemDeErro } from "../erro";
import { calcularTotais } from "../regras";
import type { Ordem } from "../types";

/** Agrupamento da ordem (NUMAGP do WMS), texto exato sem espaços nas pontas; "" = sem agrupamento. */
export function agrupamentoDe(ordem: Ordem): string {
  return ordem.numeroAgrupamento?.trim() ?? "";
}

/**
 * Pedidos selecionados, guardados por id com a ordem inteira.
 * A seleção sobrevive à troca de página e os totais consideram todas as páginas.
 *
 * Pedido com agrupamento é marcado e desmarcado junto com os demais pendentes do mesmo agrupamento,
 * inclusive os de outras páginas (buscados por `buscarAgrupamento`).
 */
export function useSelecaoOrdens(buscarAgrupamento?: (agrupamento: string) => Promise<Ordem[]>) {
  const [selecao, setSelecao] = useState<Map<number, Ordem>>(() => new Map());

  const marcarComAgrupamento = useCallback(
    (ordens: Ordem[], selecionar: boolean) => {
      const agrupamentos = new Set(ordens.map(agrupamentoDe).filter((a) => a !== ""));

      setSelecao((atual) => {
        const nova = new Map(atual);
        for (const ordem of ordens) {
          if (!ordem.idcOrdem) continue;
          if (selecionar) nova.set(ordem.idcOrdem, ordem);
          else nova.delete(ordem.idcOrdem);
        }
        // desmarcar tira o agrupamento inteiro, também o que estiver em outra página
        if (!selecionar) {
          for (const [id, ordem] of nova) {
            if (agrupamentos.has(agrupamentoDe(ordem))) nova.delete(id);
          }
        }
        return nova;
      });

      if (!selecionar || !buscarAgrupamento) return;

      for (const agrupamento of agrupamentos) {
        buscarAgrupamento(agrupamento)
          .then((doAgrupamento) => {
            setSelecao((atual) => {
              // desmarcado enquanto buscava: não volta
              if (![...atual.values()].some((o) => agrupamentoDe(o) === agrupamento)) return atual;
              const nova = new Map(atual);
              for (const ordem of doAgrupamento) {
                if (ordem.idcOrdem && agrupamentoDe(ordem) === agrupamento) nova.set(ordem.idcOrdem, ordem);
              }
              return nova;
            });
            if (doAgrupamento.length > 1) {
              toast.info(`Agrupamento ${agrupamento}: ${doAgrupamento.length} pedidos selecionados.`);
            }
          })
          .catch((erro) => {
            toast.error(mensagemDeErro(erro, `Erro ao buscar os pedidos do agrupamento ${agrupamento}.`));
          });
      }
    },
    [buscarAgrupamento],
  );

  const alternar = useCallback(
    (ordem: Ordem) => {
      if (!ordem.idcOrdem) return;
      marcarComAgrupamento([ordem], !selecao.has(ordem.idcOrdem));
    },
    [selecao, marcarComAgrupamento],
  );

  /** Marcar/desmarcar vários pela tela (ex.: todos da página): leva junto os agrupamentos deles. */
  const definirVariasComAgrupamento = marcarComAgrupamento;

  /** Marca/desmarca exatamente as ordens informadas (ex.: preenchimento automático, que já respeita os limites). */
  const definirVarias = useCallback((ordens: Ordem[], selecionar: boolean) => {
    setSelecao((atual) => {
      const nova = new Map(atual);
      for (const ordem of ordens) {
        if (!ordem.idcOrdem) continue;
        if (selecionar) nova.set(ordem.idcOrdem, ordem);
        else nova.delete(ordem.idcOrdem);
      }
      return nova;
    });
  }, []);

  const limpar = useCallback(() => setSelecao(new Map()), []);

  const ordens = useMemo(() => [...selecao.values()], [selecao]);
  const totais = useMemo(() => calcularTotais(ordens), [ordens]);
  const estaSelecionada = useCallback(
    (idcOrdem?: number) => !!idcOrdem && selecao.has(idcOrdem),
    [selecao],
  );

  return { ordens, totais, estaSelecionada, alternar, definirVarias, definirVariasComAgrupamento, limpar };
}
