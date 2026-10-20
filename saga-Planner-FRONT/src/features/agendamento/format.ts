import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { ChaveLimite } from "./types";

const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const numero = new Intl.NumberFormat("pt-BR");

export const formatarMoeda = (valor: number) => moeda.format(valor);
export const formatarNumero = (valor: number) => numero.format(valor);
export const formatarPeso = (kg: number) => `${numero.format(kg)} kg`;

export const formatarData = (data: Date | string) =>
  format(new Date(data), "dd/MM/yyyy");

/** Ex.: "terça, 06 out 2026". */
export const formatarDataExtenso = (data: Date) =>
  format(data, "EEEE, dd MMM yyyy", { locale: ptBR });

export const formatarHora = (data: Date | string) => format(new Date(data), "HH:mm");

/** Formato de cada total comparado com os limites do veículo. */
export const FORMATO_LIMITE: Record<ChaveLimite, (valor: number) => string> = {
  peso: formatarPeso,
  volumes: formatarNumero,
  pedidos: formatarNumero,
  valor: formatarMoeda,
};
