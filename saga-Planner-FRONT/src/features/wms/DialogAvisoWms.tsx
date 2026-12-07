import { useEffect, useState } from "react";
import { CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SituacaoRespostaWms } from "./api";
import { FormConectorWms } from "./FormConectorWms";
import type { AvisoWms } from "./useAvisoWms";

interface DialogAvisoWmsProps {
  aviso: AvisoWms;
  /** Só administradores informam a credencial do WMS. */
  administrador: boolean;
}

/** O agendamento está salvo, mas o WMS não foi avisado: mostra o motivo e permite corrigir e reenviar. */
export function DialogAvisoWms({ aviso, administrador }: DialogAvisoWmsProps) {
  const { agendamento, resultado, enviando } = aviso;
  const credencialRecusada = resultado?.situacao === SituacaoRespostaWms.CredencialRecusada;
  const [editando, setEditando] = useState(false);

  // Cada resposta do WMS decide de novo se a credencial precisa ser pedida.
  useEffect(() => setEditando(administrador && credencialRecusada), [administrador, credencialRecusada, resultado]);

  return (
    <Dialog open={agendamento !== null} onOpenChange={(aberto) => !aberto && !enviando && aviso.fechar()}>
      <DialogContent className="tw:sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{resultado ? "WMS não avisado" : "Avisando o WMS…"}</DialogTitle>
          <DialogDescription>
            O agendamento {agendamento?.codigoAgendamento} está salvo no Planner.
            {resultado && " O WMS ainda não recebeu a confirmação."}
          </DialogDescription>
        </DialogHeader>

        {resultado && (
          <p className="tw:m-0 tw:flex tw:gap-2 tw:rounded-md tw:bg-destructive/10 tw:p-3 tw:text-sm tw:text-destructive">
            <CircleAlert className="tw:mt-0.5 tw:size-4 tw:shrink-0" />
            {resultado.mensagem}
          </p>
        )}

        {credencialRecusada && !administrador && (
          <p className="tw:m-0 tw:text-sm">
            Peça a um administrador para atualizar a credencial do WMS no cadastro do site. Depois, reenvie pela lista
            de agendamentos do dia.
          </p>
        )}

        {editando && agendamento && !enviando ? (
          <FormConectorWms
            idcSite={agendamento.idcSite}
            rotuloSalvar="Salvar e reenviar"
            onCancelar={aviso.fechar}
            onSalvo={() => aviso.reenviar(agendamento)}
          />
        ) : (
          <DialogFooter>
            {administrador && resultado && (
              <Button
                variant="ghost"
                className="tw:sm:mr-auto"
                onClick={() => setEditando(true)}
                disabled={enviando}
              >
                Alterar conector
              </Button>
            )}
            <Button variant="outline" onClick={aviso.fechar} disabled={enviando}>
              Fechar
            </Button>
            <Button onClick={() => agendamento && aviso.reenviar(agendamento)} disabled={enviando}>
              {enviando ? "Reenviando…" : "Reenviar"}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
