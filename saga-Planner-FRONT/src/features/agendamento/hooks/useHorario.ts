import { useCallback, useMemo, useState } from "react";
import { startOfDay } from "date-fns";
import { combinarDataHora, gerarSlots, validarHorario } from "../regras";
import type { ISite } from "../types";

/** Dia e horário escolhidos para o agendamento. */
export function useHorario(site: ISite | null) {
  const [dia, setDia] = useState(() => startOfDay(new Date()));
  const [hora, setHora] = useState<string | null>(null);

  const slots = useMemo(() => gerarSlots(site, dia), [site, dia]);
  const dataHora = useMemo(() => (hora ? combinarDataHora(dia, hora) : null), [dia, hora]);
  const motivo = useMemo(
    () => (dataHora ? validarHorario(site, dataHora) : null),
    [site, dataHora],
  );

  const selecionarDia = useCallback((novoDia: Date) => {
    setDia(startOfDay(novoDia));
    setHora(null);
  }, []);

  const limparHora = useCallback(() => setHora(null), []);

  return { dia, selecionarDia, hora, selecionarHora: setHora, limparHora, slots, dataHora, motivo };
}
