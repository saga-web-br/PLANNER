import { useCallback, useMemo, useState } from "react";
import { calcularTotais } from "../regras";
import type { Ordem } from "../types";

/**
 * Pedidos selecionados, guardados por id com a ordem inteira.
 * A seleção sobrevive à troca de página e os totais consideram todas as páginas.
 */
export function useSelecaoOrdens() {
  const [selecao, setSelecao] = useState<Map<number, Ordem>>(() => new Map());

  const alternar = useCallback((ordem: Ordem) => {
    if (!ordem.idcOrdem) return;
    setSelecao((atual) => {
      const nova = new Map(atual);
      if (nova.has(ordem.idcOrdem!)) nova.delete(ordem.idcOrdem!);
      else nova.set(ordem.idcOrdem!, ordem);
      return nova;
    });
  }, []);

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

  return { ordens, totais, estaSelecionada, alternar, definirVarias, limpar };
}
