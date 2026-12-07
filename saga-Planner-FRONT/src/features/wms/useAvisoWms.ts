import { useCallback, useState } from "react";
import { toast } from "react-toastify";
import { mensagemDeErro } from "@/features/agendamento/erro";
import * as wmsApi from "./api";
import { SituacaoRespostaWms, type ResultadoWms } from "./api";

export interface AgendamentoAviso {
  idcAgendamento: number;
  idcSite: number;
  codigoAgendamento: string;
}

const falhou = (r: ResultadoWms) =>
  r.situacao === SituacaoRespostaWms.CredencialRecusada || r.situacao === SituacaoRespostaWms.Falha;

/** Agendamento salvo no Planner cujo aviso ao WMS falhou: guarda o motivo e reenvia. */
export function useAvisoWms(onAvisado: () => void) {
  const [agendamento, setAgendamento] = useState<AgendamentoAviso | null>(null);
  const [resultado, setResultado] = useState<ResultadoWms | null>(null);
  const [enviando, setEnviando] = useState(false);

  /** Abre a pendência se o WMS não recebeu o aviso. */
  const tratar = useCallback((a: AgendamentoAviso, r: ResultadoWms | null | undefined) => {
    if (!r || !falhou(r)) return;
    setAgendamento(a);
    setResultado(r);
  }, []);

  const reenviar = useCallback(
    async (a: AgendamentoAviso) => {
      setAgendamento(a);
      setEnviando(true);
      try {
        const r = await wmsApi.reenviarAviso(a.idcAgendamento);
        if (falhou(r)) {
          setResultado(r);
          return;
        }
        setAgendamento(null);
        setResultado(null);
        if (r.situacao === SituacaoRespostaWms.Sucesso) toast.success("WMS avisado do agendamento.");
        else toast.info("O site não tem conector com o WMS.");
        onAvisado();
      } catch (e) {
        setResultado({ situacao: SituacaoRespostaWms.Falha, mensagem: mensagemDeErro(e, "Erro ao reenviar.") });
      } finally {
        setEnviando(false);
      }
    },
    [onAvisado],
  );

  const fechar = useCallback(() => {
    setAgendamento(null);
    setResultado(null);
  }, []);

  return { agendamento, resultado, enviando, tratar, reenviar, fechar };
}

export type AvisoWms = ReturnType<typeof useAvisoWms>;
