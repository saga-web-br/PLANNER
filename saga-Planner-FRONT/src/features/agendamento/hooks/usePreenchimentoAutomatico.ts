import { useCallback, useState } from "react";
import { toast } from "react-toastify";
import * as agendamentoApi from "../api";
import type { PrioridadePreenchimento } from "../api";
import { mensagemDeErro } from "../erro";
import { paraParametros, type FiltrosPedidos } from "../filtros";
import type { IVeiculo, Ordem, TipoOperacao } from "../types";

export const PRIORIDADES: { valor: PrioridadePreenchimento; rotulo: string; descricao: string }[] = [
  { valor: "antigas", rotulo: "Mais antigos primeiro", descricao: "Prioriza os atrasados" },
  { valor: "peso", rotulo: "Maior peso primeiro", descricao: "Enche o veículo pelo peso" },
  { valor: "valor", rotulo: "Maior valor primeiro", descricao: "Prioriza as cargas mais valiosas" },
  { valor: "tabela", rotulo: "Ordem da tabela", descricao: "Segue a ordenação escolhida" },
];

interface Parametros {
  idcSite: number;
  idcTransportadora: number | null;
  tipo: TipoOperacao;
  filtros: FiltrosPedidos;
  veiculo: IVeiculo | null;
  selecionadas: Ordem[];
  onAdicionar: (ordens: Ordem[]) => void;
}

/** Limites do veículo, ou o motivo de não poder preencher. */
function limitesDoVeiculo(veiculo: IVeiculo | null) {
  if (!veiculo) return { limites: null, motivo: "Selecione um veículo" };
  const { pesoMax, volumeMax, ordemMax, valorMax } = veiculo;
  if (!pesoMax || !volumeMax || !ordemMax || !valorMax) {
    return { limites: null, motivo: "O modelo do veículo não tem todos os limites cadastrados" };
  }
  return { limites: { pesoMax, volumeMax, ordemMax, valorMax }, motivo: null };
}

/** Preenchimento automático do veículo, calculado no servidor sobre todos os pedidos do filtro. */
export function usePreenchimentoAutomatico(p: Parametros) {
  const [preenchendo, setPreenchendo] = useState(false);
  const veiculo = limitesDoVeiculo(p.veiculo);
  const motivoIndisponivel = !p.idcTransportadora ? "Selecione a transportadora" : veiculo.motivo;

  const preencher = useCallback(
    async (prioridade: PrioridadePreenchimento) => {
      if (!p.idcTransportadora || !veiculo.limites) return;
      setPreenchendo(true);
      try {
        const resultado = await agendamentoApi.preencherOrdens({
          idcSite: p.idcSite,
          idcTransportadora: p.idcTransportadora,
          tipoOperacao: p.tipo,
          filtros: paraParametros(p.filtros),
          prioridade,
          limites: veiculo.limites,
          idcOrdensSelecionadas: p.selecionadas.map((o) => o.idcOrdem!).filter(Boolean),
        });

        // Sem toast de sucesso: o resultado aparece nos totalizadores do rodapé e o agendamento
        // ainda depende do usuário. Toast só em caso de falha.
        p.onAdicionar(resultado.ordensAdicionadas);
      } catch (erro) {
        toast.error(mensagemDeErro(erro, "Erro ao preencher o veículo."));
      } finally {
        setPreenchendo(false);
      }
    },
    [p, veiculo.limites],
  );

  return { preencher, preenchendo, motivoIndisponivel };
}
