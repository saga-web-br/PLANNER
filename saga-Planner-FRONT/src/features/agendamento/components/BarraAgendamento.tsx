import { CircleAlert } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { FORMATO_LIMITE, formatarData } from "../format";
import type { Pendencia, Totais, UsoCapacidade } from "../types";

interface BarraAgendamentoProps {
  totais: Totais;
  uso: UsoCapacidade[];
  comVeiculo: boolean;
  dataHora: Date | null;
  hora: string | null;
  pendencias: Pendencia[];
  onAgendar: () => void;
}

/** Rodapé fixo: resumo do que vai ser agendado, totalizadores e o que ainda falta. */
export function BarraAgendamento({
  totais,
  uso,
  comVeiculo,
  dataHora,
  hora,
  pendencias,
  onAgendar,
}: BarraAgendamentoProps) {
  const pronto = pendencias.length === 0;

  return (
    <div className="tw:flex tw:shrink-0 tw:items-center tw:gap-6 tw:border-t tw:bg-background tw:px-6 tw:py-4 tw:shadow-rodape">
      <div className="tw:flex tw:min-w-0 tw:shrink-0 tw:flex-col">
        <span className="tw:text-[10px] tw:font-medium tw:tracking-wide tw:text-muted-foreground tw:uppercase">
          Agendamento
        </span>
        <span className={cn("tw:text-sm tw:font-semibold", !dataHora && "tw:font-normal tw:text-muted-foreground")}>
          {dataHora ? `${formatarData(dataHora)} às ${hora}` : "Escolha dia e horário"}
        </span>
      </div>

      {/* Totalizadores da seleção (pedidos, peso, volumes, valor) contra os limites do veículo */}
      <dl className="tw:flex tw:min-w-0 tw:flex-1 tw:flex-wrap tw:items-center tw:divide-x tw:border-l">
        {uso.map((item) => (
          <Totalizador key={item.chave} item={item} comVeiculo={comVeiculo} />
        ))}
      </dl>

      <div className="tw:flex tw:shrink-0 tw:items-center tw:gap-2">
        {!pronto && (
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" className="tw:text-warning">
                <CircleAlert data-icon="inline-start" />
                O que falta ({pendencias.length})
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="tw:w-72">
              <p className="tw:mb-2 tw:text-sm tw:font-medium">Para agendar, falta:</p>
              <ul className="tw:flex tw:list-disc tw:flex-col tw:gap-1 tw:pl-5 tw:text-sm">
                {pendencias.map((p) => (
                  <li key={p.id}>{p.mensagem}</li>
                ))}
              </ul>
            </PopoverContent>
          </Popover>
        )}
        <Button size="lg" onClick={onAgendar} disabled={!pronto}>
          Agendar{totais.pedidos > 0 ? ` (${totais.pedidos})` : ""}
        </Button>
      </div>
    </div>
  );
}

function Totalizador({ item, comVeiculo }: { item: UsoCapacidade; comVeiculo: boolean }) {
  const formatar = FORMATO_LIMITE[item.chave];
  const percentual =
    item.limite === null ? (item.excedido ? 100 : 0) : Math.min(100, (item.atual / item.limite) * 100);

  return (
    <div className="tw:flex tw:min-w-24 tw:flex-col tw:gap-1.5 tw:px-5 tw:py-1">
      <dt className="tw:text-[10px] tw:font-medium tw:tracking-wide tw:text-muted-foreground tw:uppercase">
        {item.rotulo}
      </dt>
      <dd className="tw:flex tw:items-baseline tw:gap-1 tw:whitespace-nowrap tw:tabular-nums">
        <span className={cn("tw:text-lg tw:leading-none tw:font-bold", item.excedido && "tw:text-destructive")}>
          {formatar(item.atual)}
        </span>
        {comVeiculo && (
          <span className="tw:text-sm tw:font-medium tw:text-muted-foreground">
            {item.limite === null ? "sem limite" : `/ ${formatar(item.limite)}`}
          </span>
        )}
      </dd>
      <span className="tw:h-1 tw:overflow-hidden tw:rounded-full tw:bg-muted">
        <span
          className={cn(
            "tw:block tw:h-full tw:rounded-full tw:transition-[width]",
            item.excedido ? "tw:bg-destructive" : percentual > 85 ? "tw:bg-warning" : "tw:bg-primary",
          )}
          style={{ width: `${comVeiculo ? percentual : 0}%` }}
        />
      </span>
    </div>
  );
}
