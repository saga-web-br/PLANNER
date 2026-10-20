import type { ReactNode } from "react";
import { ptBR } from "date-fns/locale";
import { ArrowUpDown, CalendarRange, Clock, X } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Toggle } from "@/components/ui/toggle";
import { ORDENACOES, SEM, TODOS, type FiltroReferencia, type FiltrosPedidos } from "../filtros";
import { formatarData } from "../format";
import type { FluxoOperacao, IRota } from "../types";

interface BarraFiltrosProps {
  filtros: FiltrosPedidos;
  onAlterar: (parcial: Partial<FiltrosPedidos>) => void;
  onLimpar: () => void;
  ativos: number;
  rotas: IRota[];
  fluxos: FluxoOperacao[];
  desabilitada: boolean;
  /** Ação à direita da ordenação (ex.: preencher veículo). */
  acao?: ReactNode;
}

/** Filtros e ordenação da lista de pedidos. Tudo é enviado à API; nada é filtrado no cliente. */
export function BarraFiltros({ filtros, onAlterar, onLimpar, ativos, rotas, fluxos, desabilitada, acao }: BarraFiltrosProps) {
  return (
    <div className="tw:flex tw:flex-wrap tw:items-center tw:gap-2">
      <SelectReferencia
        valor={filtros.rota}
        onValor={(rota) => onAlterar({ rota })}
        rotuloTodos="Todas as rotas"
        rotuloSem="Sem rota"
        opcoes={rotas.map((r) => ({ id: r.idcRota, nome: r.nomeRota }))}
        desabilitado={desabilitada}
      />
      <SelectReferencia
        valor={filtros.fluxo}
        onValor={(fluxo) => onAlterar({ fluxo })}
        rotuloTodos="Todos os fluxos"
        rotuloSem="Sem fluxo"
        opcoes={fluxos.map((f) => ({ id: f.idcFluxoOperacao, nome: f.nomeFluxoOperacao }))}
        desabilitado={desabilitada}
      />
      <FiltroPeriodo filtros={filtros} onAlterar={onAlterar} desabilitado={desabilitada} />
      <Toggle
        variant="outline"
        size="sm"
        pressed={filtros.somenteAtrasados}
        onPressedChange={(somenteAtrasados) => onAlterar({ somenteAtrasados })}
        disabled={desabilitada}
        className="tw:data-[state=on]:border-warning tw:data-[state=on]:bg-warning/10 tw:data-[state=on]:text-warning"
      >
        <Clock data-icon="inline-start" />
        Só atrasados
      </Toggle>

      {ativos > 0 && (
        <Button variant="ghost" size="sm" onClick={onLimpar}>
          <X data-icon="inline-start" />
          Limpar filtros ({ativos})
        </Button>
      )}

      <Select value={filtros.ordenacao} onValueChange={(ordenacao) => onAlterar({ ordenacao })} disabled={desabilitada}>
        <SelectTrigger size="sm" className="tw:ml-auto tw:w-52" aria-label="Ordenar por">
          <ArrowUpDown className="tw:text-muted-foreground" />
          <SelectValue />
        </SelectTrigger>
        <SelectContent align="end">
          {ORDENACOES.map((o) => (
            <SelectItem key={o.valor} value={o.valor}>
              {o.rotulo}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {acao}
    </div>
  );
}

function SelectReferencia({
  valor,
  onValor,
  rotuloTodos,
  rotuloSem,
  opcoes,
  desabilitado,
}: {
  valor: FiltroReferencia;
  onValor: (valor: FiltroReferencia) => void;
  rotuloTodos: string;
  rotuloSem: string;
  opcoes: { id: number; nome: string }[];
  desabilitado: boolean;
}) {
  const ativo = valor !== TODOS;
  return (
    <Select value={valor} onValueChange={(v) => onValor(v as FiltroReferencia)} disabled={desabilitado}>
      <SelectTrigger
        size="sm"
        className={cn("tw:w-44", ativo && "tw:border-primary tw:bg-accent tw:text-accent-foreground")}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={TODOS}>{rotuloTodos}</SelectItem>
        <SelectItem value={SEM}>{rotuloSem}</SelectItem>
        {opcoes.length > 0 && <SelectSeparator />}
        {opcoes.map((o) => (
          <SelectItem key={o.id} value={String(o.id)}>
            {o.nome}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function FiltroPeriodo({
  filtros,
  onAlterar,
  desabilitado,
}: {
  filtros: FiltrosPedidos;
  onAlterar: (parcial: Partial<FiltrosPedidos>) => void;
  desabilitado: boolean;
}) {
  const { dataInicio, dataFim } = filtros;
  const rotulo = dataInicio
    ? dataFim && dataFim.getTime() !== dataInicio.getTime()
      ? `${formatarData(dataInicio)} – ${formatarData(dataFim)}`
      : formatarData(dataInicio)
    : "Período";

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          disabled={desabilitado}
          className={cn(dataInicio && "tw:border-primary tw:bg-accent tw:text-accent-foreground")}
        >
          <CalendarRange data-icon="inline-start" />
          {rotulo}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="tw:w-auto tw:p-0" align="start">
        <Calendar
          mode="range"
          locale={ptBR}
          numberOfMonths={2}
          selected={dataInicio ? { from: dataInicio, to: dataFim ?? undefined } : undefined}
          defaultMonth={dataInicio ?? undefined}
          onSelect={(faixa) => onAlterar({ dataInicio: faixa?.from ?? null, dataFim: faixa?.to ?? null })}
        />
        {dataInicio && (
          <div className="tw:flex tw:justify-end tw:border-t tw:p-2">
            <Button variant="ghost" size="sm" onClick={() => onAlterar({ dataInicio: null, dataFim: null })}>
              Limpar período
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
