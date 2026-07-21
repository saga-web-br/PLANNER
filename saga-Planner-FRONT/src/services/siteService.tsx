import api from "./api";
import { siteID } from "./globals";

export interface Site {
  idcSite: number;
  codigoSite: string;
  nomeSite: string;
  endereco: string;
  latitude: string;
  longitude: string;
  descricaoSite: string;
  quantidadeCarga: number;
  quantidadeDescarga: number;
  bairro: string;
  complemento: string | null;
  numero: string | null;
  tempoEsperaMed: string | null;
  tempoTotalMed: string | null;
  urlImagemTotem: string;
  urlImagemTotem2: string;
  horaInicioOperacao: string;
  horaFimOperacao: string;
  horaInicioAlmoco: string;
  horaFimAlmoco: string;
  tempoMaxEspera: number;
  tempoToleranciaAgendamento_Antes: number;
  tempoToleranciaAgendamento_Depois: number;
}

let cachedSite: Site | null = null;
let sitePromise: Promise<Site | null> | null = null;

export const getSite = async (): Promise<Site | null> => {
  try {
    // se já está em cache, retorna imediatamente
    if (cachedSite) return cachedSite;

    // se já há uma promise em andamento, retorna ela
    if (sitePromise) return sitePromise;

    sitePromise = api
      .get(`Site/buscar-por-id?idcSite=${siteID}`)
      .then(response => {
        const data = response.data;

        // Pode vir como array OU como objeto
        const site: Site | null = Array.isArray(data)
          ? data[0] ?? null
          : data ?? null;

        if (!site) {
          throw new Error("Dados do site não encontrados.");
        }

        cachedSite = site;
        return cachedSite;
      })
      .catch(error => {
        console.error("❌ Erro ao buscar dados do site:", error);
        sitePromise = null; // reseta a promise para permitir nova tentativa
        return null; // em vez de lançar, retorna null
      });

    return sitePromise;
  } catch (error) {
    console.error("❌ Erro inesperado em getSite:", error);
    return null;
  }
};
