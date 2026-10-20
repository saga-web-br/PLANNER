import { useCallback, useEffect, useMemo, useState } from "react";
import { format, isSameDay } from "date-fns";
import { toast } from "react-toastify";
import * as agendamentoApi from "../api";
import { mensagemDeErro } from "../erro";
import type { AgendamentoResponseDTO, TipoOperacao } from "../types";

interface Parametros {
  idcSite: number;
  idcTransportadora: number | null;
  dia: Date;
  tipo: TipoOperacao;
}

/** Chave de dia usada nos mapas de contagem ("2026-10-07"). */
export const chaveDia = (data: Date | string) => format(new Date(data), "yyyy-MM-dd");
/** Hora cheia de um agendamento ("09:00"). */
export const horaCheia = (data: Date | string) => `${format(new Date(data), "HH")}:00`;

/**
 * Agendamentos ativos da transportadora selecionada, do tipo escolhido:
 * os do dia, a contagem por dia (visão do mês) e a escala para comparar ocupação por hora.
 */
export function useAgenda({ idcSite, idcTransportadora, dia, tipo }: Parametros) {
  const [agendamentos, setAgendamentos] = useState<AgendamentoResponseDTO[]>([]);
  const [carregando, setCarregando] = useState(false);

  const carregar = useCallback(async () => {
    if (!idcTransportadora) {
      setAgendamentos([]);
      return;
    }
    setCarregando(true);
    try {
      setAgendamentos(await agendamentoApi.listarAgendamentos(idcSite, idcTransportadora));
    } catch (erro) {
      setAgendamentos([]);
      toast.error(mensagemDeErro(erro, "Erro ao carregar agendamentos."));
    } finally {
      setCarregando(false);
    }
  }, [idcSite, idcTransportadora]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const doTipo = useMemo(
    () =>
      agendamentos
        .filter((a) => a.idcTipoPedido === tipo)
        .sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime()),
    [agendamentos, tipo],
  );

  const doDia = useMemo(() => doTipo.filter((a) => isSameDay(new Date(a.data), dia)), [doTipo, dia]);

  const { porDia, escalaPorHora } = useMemo(() => {
    const dias = new Map<string, number>();
    const horas = new Map<string, number>();
    for (const a of doTipo) {
      const d = chaveDia(a.data);
      dias.set(d, (dias.get(d) ?? 0) + 1);
      const h = `${d} ${horaCheia(a.data)}`;
      horas.set(h, (horas.get(h) ?? 0) + 1);
    }
    // Referência das barras: o horário mais cheio de todo o período, para comparar dias entre si.
    return { porDia: dias, escalaPorHora: Math.max(1, ...horas.values()) };
  }, [doTipo]);

  const porHora = useMemo(() => {
    const horas = new Map<string, number>();
    for (const a of doDia) horas.set(horaCheia(a.data), (horas.get(horaCheia(a.data)) ?? 0) + 1);
    return horas;
  }, [doDia]);

  return { doDia, porHora, porDia, escalaPorHora, carregando, recarregar: carregar };
}

export type Agenda = ReturnType<typeof useAgenda>;
