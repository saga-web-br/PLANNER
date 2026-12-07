import { useEffect, useMemo, useRef, useState } from "react";
import { addDays, isToday } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Clock3, ListChecks } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Calendar, CalendarDayButton } from "@/components/ui/calendar";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatarDataExtenso } from "../format";
import { chaveDia, type Agenda } from "../hooks/useAgenda";
import { ROTULO_MOTIVO } from "../regras";
import { TipoOperacao, type AgendamentoResponseDTO, type ISite, type MotivoIndisponivel, type Slot } from "../types";
import { DialogAgendamentosDia } from "./DialogAgendamentosDia";

interface PainelDisponibilidadeProps {
  site: ISite | null;
  tipo: TipoOperacao;
  dia: Date;
  onDia: (dia: Date) => void;
  slots: Slot[];
  hora: string | null;
  onHora: (hora: string | null) => void;
  motivoHora: MotivoIndisponivel | null;
  agenda: Agenda;
  onReenviarWms: (agendamento: AgendamentoResponseDTO) => void;
}

type Aba = "mes" | "dia";

/** Itens da régua: horários, com o almoço agrupado num só bloco. */
type ItemRegua = { tipo: "slot"; slot: Slot } | { tipo: "almoco"; inicio: string; fim: string };

function montarRegua(slots: Slot[]): ItemRegua[] {
  const itens: ItemRegua[] = [];
  for (const slot of slots) {
    const anterior = itens[itens.length - 1];
    if (slot.motivo !== "almoco") itens.push({ tipo: "slot", slot });
    else if (anterior?.tipo === "almoco") anterior.fim = slot.hora;
    else itens.push({ tipo: "almoco", inicio: slot.hora, fim: slot.hora });
  }
  return itens;
}

export function PainelDisponibilidade(p: PainelDisponibilidadeProps) {
  const [aba, setAba] = useState<Aba>("mes");
  const [verAgendamentos, setVerAgendamentos] = useState(false);

  const site = p.site;
  const expediente = site?.horaInicioOperacao
    ? `${site.horaInicioOperacao}–${site.horaFimOperacao}` +
      (site.horaInicioAlmoco ? ` · almoço ${site.horaInicioAlmoco}–${site.horaFimAlmoco}` : "")
    : null;

  // Escolher o dia no mês leva direto para a aba Dia: o próximo passo é o horário.
  const escolherDiaNoMes = (dia: Date) => {
    p.onDia(dia);
    setAba("dia");
  };

  return (
    <Card size="sm" className="tw:gap-3">
      <CardHeader>
        <CardTitle className="tw:text-base tw:font-semibold">Disponibilidade</CardTitle>
        {expediente && (
          <CardDescription className="tw:flex tw:items-center tw:gap-1">
            <Clock3 className="tw:size-3.5" />
            Expediente {expediente}
          </CardDescription>
        )}
        <CardAction>
          <Button variant="outline" size="sm" onClick={() => setVerAgendamentos(true)}>
            <ListChecks data-icon="inline-start" />
            Ver agendamentos
            {p.agenda.doDia.length > 0 && (
              <span className="tw:rounded-full tw:bg-primary tw:px-1.5 tw:text-xs tw:font-semibold tw:text-primary-foreground">
                {p.agenda.doDia.length}
              </span>
            )}
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent>
        <Tabs value={aba} onValueChange={(v) => setAba(v as Aba)} className="tw:gap-3">
          <TabsList className="tw:grid tw:w-full tw:grid-cols-2">
            <TabsTrigger value="mes">Dia</TabsTrigger>
            <TabsTrigger value="dia">Horário</TabsTrigger>
          </TabsList>

          {/* As duas abas ocupam a mesma célula: o painel fica com a altura da maior (o calendário)
              e a troca de aba não desloca o layout. A inativa fica só invisível. */}
          {/* minmax(0,1fr): a coluna não cresce com o conteúdo; quem rola é só a régua de horas. */}
          <div className="tw:grid tw:grid-cols-[minmax(0,1fr)]">
            <TabsContent
              value="mes"
              forceMount
              className="tw:col-start-1 tw:row-start-1 tw:min-w-0 tw:data-[state=inactive]:invisible"
            >
              <CalendarioMes dia={p.dia} tipo={p.tipo} porDia={p.agenda.porDia} onDia={escolherDiaNoMes} />
            </TabsContent>
            <TabsContent
              value="dia"
              forceMount
              className="tw:col-start-1 tw:row-start-1 tw:flex tw:min-h-0 tw:min-w-0 tw:flex-col tw:gap-3 tw:data-[state=inactive]:invisible"
            >
              <NavegadorDia dia={p.dia} onDia={p.onDia} />
              <GraficoHoras
                dia={p.dia}
                slots={p.slots}
                hora={p.hora}
                onHora={p.onHora}
                porHora={p.agenda.porHora}
                escala={p.agenda.escalaPorHora}
              />
              {p.hora && p.motivoHora && (
                <p className="tw:text-sm tw:text-destructive">{ROTULO_MOTIVO[p.motivoHora]}</p>
              )}
            </TabsContent>
          </div>
        </Tabs>
      </CardContent>

      <DialogAgendamentosDia
        aberto={verAgendamentos}
        onAberto={setVerAgendamentos}
        dia={p.dia}
        tipo={p.tipo}
        agendamentos={p.agenda.doDia}
        hora={p.hora}
        onReenviarWms={(agendamento) => {
          setVerAgendamentos(false);
          p.onReenviarWms(agendamento);
        }}
      />
    </Card>
  );
}

// ------------------------------------------------------------------------------------- aba Mês

function CalendarioMes({
  dia,
  tipo,
  porDia,
  onDia,
}: {
  dia: Date;
  tipo: TipoOperacao;
  porDia: Map<string, number>;
  onDia: (dia: Date) => void;
}) {
  const [mes, setMes] = useState(dia);
  useEffect(() => setMes(dia), [dia]);
  const corTipo = tipo === TipoOperacao.Carga ? "tw:bg-carga" : "tw:bg-descarga";

  return (
    <Calendar
      mode="single"
      locale={ptBR}
      selected={dia}
      onSelect={(novo) => novo && onDia(novo)}
      month={mes}
      onMonthChange={setMes}
      className="tw:mx-auto tw:p-0 tw:[--cell-size:--spacing(10)]"
      components={{
        DayButton: ({ children, ...props }) => {
          const quantidade = porDia.get(chaveDia(props.day.date)) ?? 0;
          return (
            <CalendarDayButton locale={ptBR} {...props}>
              {children}
              {quantidade > 0 && (
                <span
                  className={cn(
                    // badge vazando no canto: o número do dia continua centralizado
                    "tw:absolute tw:-top-1 tw:-right-1 tw:z-20 tw:flex tw:h-4 tw:min-w-4 tw:items-center tw:justify-center tw:rounded-full tw:px-1 tw:text-[10px] tw:leading-none tw:font-semibold tw:text-white tw:opacity-100! tw:ring-2 tw:ring-card",
                    corTipo,
                  )}
                >
                  {quantidade}
                </span>
              )}
            </CalendarDayButton>
          );
        },
      }}
    />
  );
}

// ------------------------------------------------------------------------------------- aba Dia

function NavegadorDia({ dia, onDia }: { dia: Date; onDia: (dia: Date) => void }) {
  return (
    <div className="tw:flex tw:items-center tw:gap-1 tw:rounded-lg tw:border tw:bg-muted/30 tw:p-0.5">
      <Button variant="ghost" size="icon-sm" onClick={() => onDia(addDays(dia, -1))} aria-label="Dia anterior">
        <ChevronLeft />
      </Button>
      <span className="tw:flex tw:min-w-0 tw:flex-1 tw:items-center tw:justify-center tw:gap-2 tw:truncate tw:text-sm tw:font-semibold">
        <CalendarDays className="tw:size-4 tw:text-primary" />
        {isToday(dia) && <span className="tw:text-primary">Hoje ·</span>}
        <span className="tw:inline-block tw:first-letter:uppercase">{formatarDataExtenso(dia)}</span>
      </span>
      <Button variant="ghost" size="icon-sm" onClick={() => onDia(addDays(dia, 1))} aria-label="Próximo dia">
        <ChevronRight />
      </Button>
    </div>
  );
}

/** Horários do dia como colunas: a barra mostra quantos agendamentos já há; o chip escolhe a hora. */
function GraficoHoras({
  dia,
  slots,
  hora,
  onHora,
  porHora,
  escala,
}: {
  dia: Date;
  slots: Slot[];
  hora: string | null;
  onHora: (hora: string | null) => void;
  porHora: Map<string, number>;
  escala: number;
}) {
  // Horas passadas ficam visíveis (registro do que já foi agendado), mas desabilitadas.
  const regua = useMemo(() => montarRegua(slots), [slots]);
  const trilho = useRef<HTMLDivElement>(null);

  // Hoje, centraliza a hora atual; nos outros dias, o primeiro horário disponível.
  const horaAtual = isToday(dia) ? `${String(new Date().getHours()).padStart(2, "0")}:00` : null;
  const foco = horaAtual ?? slots.find((s) => s.motivo === null)?.hora;
  useEffect(() => {
    const container = trilho.current;
    const alvo = container?.querySelector<HTMLElement>(`[data-hora="${foco}"]`);
    if (!container || !alvo) return;
    const deslocamento = alvo.offsetLeft - container.offsetLeft;
    container.scrollLeft = deslocamento - (container.clientWidth - alvo.offsetWidth) / 2;
  }, [foco]);
  const horaEhSlot = hora !== null && slots.some((s) => s.hora === hora);

  if (regua.length === 0) {
    return (
      <div className="tw:flex tw:flex-1 tw:flex-col tw:items-center tw:justify-center tw:gap-3 tw:text-sm tw:text-muted-foreground">
        Nenhum horário disponível neste dia.
        <ChipOutroHorario hora={horaEhSlot ? null : hora} onHora={onHora} />
      </div>
    );
  }

  return (
    <div
      ref={trilho}
      className="tw:flex tw:min-h-40 tw:w-full tw:min-w-0 tw:flex-1 tw:items-stretch tw:gap-1 tw:overflow-x-auto tw:pb-1"
    >
      {regua.map((item) =>
        item.tipo === "almoco" ? (
          <ColunaAlmoco key={`almoco-${item.inicio}`} inicio={item.inicio} fim={item.fim} />
        ) : (
          <ColunaHora
            key={item.slot.hora}
            slot={item.slot}
            ocupados={porHora.get(item.slot.hora) ?? 0}
            escala={escala}
            agora={horaAtual === item.slot.hora}
            selecionado={hora === item.slot.hora}
            onSelecionar={() => onHora(hora === item.slot.hora ? null : item.slot.hora)}
          />
        ),
      )}
      <div className="tw:flex tw:flex-col tw:justify-end">
        <ChipOutroHorario hora={horaEhSlot ? null : hora} onHora={onHora} />
      </div>
    </div>
  );
}

function ColunaHora({
  slot,
  ocupados,
  escala,
  agora,
  selecionado,
  onSelecionar,
}: {
  slot: Slot;
  ocupados: number;
  escala: number;
  /** Hora corrente: marcada mesmo indisponível, como referência na régua. */
  agora: boolean;
  selecionado: boolean;
  onSelecionar: () => void;
}) {
  const indisponivel = slot.motivo !== null;
  const agendados = ocupados > 0 ? ` · ${ocupados} agendamento${ocupados > 1 ? "s" : ""}` : "";
  const dica = indisponivel
    ? `${slot.hora} · ${ROTULO_MOTIVO[slot.motivo!]}${agendados}`
    : ocupados > 0
      ? `${slot.hora} · ${ocupados} agendamento${ocupados > 1 ? "s" : ""}`
      : `${slot.hora} · livre`;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          disabled={indisponivel}
          onClick={onSelecionar}
          aria-pressed={selecionado}
          aria-label={dica}
          data-hora={slot.hora}
          className="tw:group tw:flex tw:min-w-9 tw:flex-1 tw:shrink-0 tw:flex-col tw:items-stretch tw:gap-1 tw:outline-none tw:disabled:cursor-not-allowed"
        >
          {/* Área do gráfico: trilho sempre visível (como barra de progresso vertical),
              preenchido de baixo para cima conforme a ocupação. */}
          <span className="tw:flex tw:flex-1 tw:flex-col tw:items-center tw:gap-1">
            <span className="tw:h-3 tw:text-[10px] tw:leading-none tw:font-semibold tw:text-muted-foreground tw:tabular-nums">
              {ocupados > 0 ? ocupados : ""}
            </span>
            <span
              className={cn(
                "tw:flex tw:w-3/5 tw:flex-1 tw:flex-col tw:justify-end tw:overflow-hidden tw:rounded-sm tw:bg-muted",
                indisponivel && "tw:opacity-40",
              )}
            >
              <span
                className={cn(
                  "tw:w-full tw:rounded-sm tw:transition-[height]",
                  selecionado ? "tw:bg-primary" : "tw:bg-primary/45 tw:group-hover:bg-primary/60",
                )}
                style={{ height: `${(ocupados / escala) * 100}%` }}
              />
            </span>
          </span>
          <span
            className={cn(
              "tw:flex tw:h-11 tw:flex-col tw:items-center tw:justify-center tw:rounded-md tw:border tw:tabular-nums tw:transition-colors tw:group-focus-visible:ring-3 tw:group-focus-visible:ring-ring/50",
              selecionado
                ? "tw:border-primary tw:bg-primary tw:text-primary-foreground"
                : "tw:bg-background tw:group-hover:bg-muted",
              indisponivel && !agora && "tw:text-muted-foreground/50 tw:line-through",
              agora && !selecionado && "tw:border-primary tw:text-primary",
            )}
          >
            <span className="tw:text-sm tw:leading-none tw:font-semibold">{slot.hora.slice(0, 2)}</span>
            <span
              className={cn(
                "tw:text-[10px] tw:leading-tight",
                selecionado ? "tw:text-primary-foreground/80" : agora ? "tw:font-semibold" : "tw:text-muted-foreground",
              )}
            >
              {agora ? "agora" : "H"}
            </span>
          </span>
        </button>
      </TooltipTrigger>
      <TooltipContent>{dica}</TooltipContent>
    </Tooltip>
  );
}

function ColunaAlmoco({ inicio, fim }: { inicio: string; fim: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          aria-label={`Almoço ${inicio}–${fim}`}
          className="tw:w-4 tw:shrink-0 tw:rounded-md tw:border tw:border-dashed tw:bg-[repeating-linear-gradient(45deg,var(--muted)_0_3px,transparent_3px_6px)]"
        />
      </TooltipTrigger>
      <TooltipContent>Almoço do CD · {inicio}–{fim}</TooltipContent>
    </Tooltip>
  );
}

function ChipOutroHorario({ hora, onHora }: { hora: string | null; onHora: (hora: string | null) => void }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "tw:flex tw:h-11 tw:shrink-0 tw:items-center tw:gap-1 tw:rounded-md tw:border tw:px-2 tw:text-xs tw:outline-none tw:focus-visible:ring-3 tw:focus-visible:ring-ring/50",
            hora
              ? "tw:border-primary tw:bg-primary tw:text-primary-foreground"
              : "tw:border-dashed tw:bg-background tw:text-muted-foreground tw:hover:bg-muted",
          )}
        >
          {hora ?? "Outro"}
          <ChevronDown className="tw:size-3" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="tw:w-48">
        <label className="tw:flex tw:flex-col tw:gap-1.5 tw:text-sm">
          Horário específico
          <Input type="time" value={hora ?? ""} onChange={(e) => onHora(e.target.value || null)} />
        </label>
      </PopoverContent>
    </Popover>
  );
}
