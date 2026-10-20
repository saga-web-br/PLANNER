import { cn } from "cn";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatarDataExtenso, formatarHora } from "../format";
import { horaCheia } from "../hooks/useAgenda";
import { ROTULO_TIPO_OPERACAO, type AgendamentoResponseDTO, type TipoOperacao } from "../types";

interface DialogAgendamentosDiaProps {
  aberto: boolean;
  onAberto: (aberto: boolean) => void;
  dia: Date;
  tipo: TipoOperacao;
  agendamentos: AgendamentoResponseDTO[];
  /** Hora escolhida: os agendamentos dela ficam destacados. */
  hora: string | null;
}

export function DialogAgendamentosDia({ aberto, onAberto, dia, tipo, agendamentos, hora }: DialogAgendamentosDiaProps) {
  const horaSelecionada = hora ? `${hora.slice(0, 2)}:00` : null;
  const tipoRotulo = ROTULO_TIPO_OPERACAO[tipo].toLowerCase();

  return (
    <Dialog open={aberto} onOpenChange={onAberto}>
      <DialogContent className="tw:sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="tw:first-letter:uppercase">{formatarDataExtenso(dia)}</DialogTitle>
          <DialogDescription>
            {agendamentos.length === 0
              ? `Nenhuma ${tipoRotulo} agendada neste dia.`
              : `${agendamentos.length} ${tipoRotulo}${agendamentos.length > 1 ? "s" : ""} agendada${agendamentos.length > 1 ? "s" : ""}`}
          </DialogDescription>
        </DialogHeader>

        {agendamentos.length > 0 && (
          <ul className="tw:flex tw:max-h-96 tw:flex-col tw:gap-1.5 tw:overflow-y-auto">
            {agendamentos.map((a) => (
              <li
                key={a.idcAgendamento}
                className={cn(
                  "tw:flex tw:items-center tw:gap-3 tw:rounded-md tw:border tw:px-3 tw:py-2 tw:text-sm",
                  horaCheia(a.data) === horaSelecionada && "tw:border-primary tw:bg-accent",
                )}
              >
                <span className="tw:font-semibold tw:tabular-nums">{formatarHora(a.data)}</span>
                <span className="tw:flex tw:min-w-0 tw:flex-1 tw:flex-col">
                  <span className="tw:truncate tw:font-medium">{a.codigoAgendamento}</span>
                  <span className="tw:truncate tw:text-xs tw:text-muted-foreground">
                    {[a.veiculo?.placaVeiculo, a.motorista?.nomeMotorista, a.nomeRota ?? a.rota?.nomeRota]
                      .filter(Boolean)
                      .join(" · ") || "Sem detalhes"}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
