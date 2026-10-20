import { isAxiosError } from "axios";

/** A API responde erro como `{ error: string }` ou texto puro, conforme o endpoint. */
export function mensagemDeErro(erro: unknown, padrao: string): string {
  if (!isAxiosError(erro)) return padrao;
  const corpo = erro.response?.data;
  if (typeof corpo === "string" && corpo.trim()) return corpo;
  if (corpo && typeof corpo === "object" && "error" in corpo && typeof corpo.error === "string") {
    return corpo.error;
  }
  if (!erro.response) return "Sem conexão com o servidor.";
  return padrao;
}
