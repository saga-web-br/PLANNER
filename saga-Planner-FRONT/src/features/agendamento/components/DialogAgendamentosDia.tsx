import { cn } from "cn";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SituacaoAvisoWms } from "@/features/wms/api";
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
  onReenviarWms: (agendamento: AgendamentoResponseDTO) => void;
}

export function DialogAgendamentosDia({
  aberto,
  onAberto,
  dia,
  tipo,
  agendamentos,
  hora,
  onReenviarWms,
}: DialogAgendamentosDiaProps) {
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
                {a.situacaoWms === SituacaoAvisoWms.Avisado && (
                  <span className="tw:shrink-0 tw:text-xs tw:text-success">WMS avisado</span>
                )}
                {a.situacaoWms === SituacaoAvisoWms.Pendente && (
                  <span className="tw:flex tw:shrink-0 tw:items-center tw:gap-2">
                    <span className="tw:text-xs tw:text-warning">WMS não avisado</span>
                    <Button variant="outline" size="sm" onClick={() => onReenviarWms(a)}>
                      Reenviar
                    </Button>
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
