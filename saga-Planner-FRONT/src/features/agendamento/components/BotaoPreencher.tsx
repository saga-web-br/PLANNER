import { useState } from "react";
import { ChevronDown, ListX, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { PrioridadePreenchimento } from "../api";
import { PRIORIDADES } from "../hooks/usePreenchimentoAutomatico";

interface BotaoPreencherProps {
  onPreencher: (prioridade: PrioridadePreenchimento) => void;
  preenchendo: boolean;
  /** Preenchido quando não dá para preencher (ex.: sem veículo); desabilita as opções de preenchimento. */
  motivoIndisponivel: string | null;
  /** Total de pedidos marcados, em todas as páginas. */
  quantidadeSelecionada: number;
  onDesmarcarTodos: () => void;
}

/** "Preencher veículo": escolhe a prioridade e marca os pedidos que cabem; também desmarca tudo. */
export function BotaoPreencher({
  onPreencher,
  preenchendo,
  motivoIndisponivel,
  quantidadeSelecionada,
  onDesmarcarTodos,
}: BotaoPreencherProps) {
  const [aberto, setAberto] = useState(false);
  const podePreencher = motivoIndisponivel === null;
  // Sem veículo ainda dá para abrir e desmarcar, se houver seleção.
  const desabilitado = preenchendo || (!podePreencher && quantidadeSelecionada === 0);

  const botao = (
    <Button variant="outline" size="sm" disabled={desabilitado}>
      <Sparkles data-icon="inline-start" className="tw:text-primary" />
      {preenchendo ? "Preenchendo…" : "Preencher veículo"}
      <ChevronDown data-icon="inline-end" />
    </Button>
  );

  if (desabilitado && motivoIndisponivel) {
    return (
      <Tooltip>
        {/* span: botão desabilitado não dispara eventos de ponteiro */}
        <TooltipTrigger asChild>
          <span className="tw:inline-flex">{botao}</span>
        </TooltipTrigger>
        <TooltipContent>{motivoIndisponivel}</TooltipContent>
      </Tooltip>
    );
  }

  const executar = (acao: () => void) => () => {
    setAberto(false);
    acao();
  };

  return (
    <Popover open={aberto} onOpenChange={setAberto}>
      <PopoverTrigger asChild>{botao}</PopoverTrigger>
      <PopoverContent align="end" className="tw:w-72 tw:p-1">
        <p className="tw:px-2 tw:pt-1.5 tw:pb-1 tw:text-xs tw:text-muted-foreground">
          {podePreencher
            ? "Marca os pedidos do filtro que cabem no veículo, nesta ordem:"
            : `${motivoIndisponivel} para preencher.`}
        </p>
        <ul className="tw:flex tw:flex-col">
          {PRIORIDADES.map((p) => (
            <li key={p.valor}>
              <Opcao
                titulo={p.rotulo}
                descricao={p.descricao}
                desabilitada={!podePreencher}
                onClick={executar(() => onPreencher(p.valor))}
              />
            </li>
          ))}
        </ul>

        {quantidadeSelecionada > 0 && (
          <>
            <Separator className="tw:my-1" />
            <Opcao
              icone={<ListX className="tw:size-4" />}
              titulo={`Desmarcar todos (${quantidadeSelecionada})`}
              descricao="Limpa a seleção de todas as páginas"
              onClick={executar(onDesmarcarTodos)}
            />
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}

function Opcao({
  titulo,
  descricao,
  icone,
  desabilitada,
  onClick,
}: {
  titulo: string;
  descricao: string;
  icone?: React.ReactNode;
  desabilitada?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={desabilitada}
      onClick={onClick}
      className="tw:flex tw:w-full tw:items-start tw:gap-2 tw:rounded-md tw:px-2 tw:py-1.5 tw:text-left tw:outline-none tw:hover:bg-muted tw:focus-visible:bg-muted tw:disabled:pointer-events-none tw:disabled:opacity-50"
    >
      {icone && <span className="tw:mt-0.5 tw:text-muted-foreground">{icone}</span>}
      <span className="tw:flex tw:flex-col">
        <span className="tw:text-sm tw:font-medium">{titulo}</span>
        <span className="tw:text-xs tw:text-muted-foreground">{descricao}</span>
      </span>
    </button>
  );
}
