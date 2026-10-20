import { useState, type ReactNode } from "react";
import { Check, ChevronsUpDown, Plus } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface CardSeletorProps<T> {
  icone: ReactNode;
  rotulo: string;
  placeholder: string;
  opcoes: T[];
  selecionado: T | null;
  onSelecionar: (item: T | null) => void;
  obterChave: (item: T) => number;
  obterTitulo: (item: T) => string;
  /** Linha secundária, no card e na lista. */
  obterDetalhe?: (item: T) => string | undefined;
  /** Texto pesquisável além do título (ex.: modelo, tipo). */
  obterTextoBusca?: (item: T) => string;
  desabilitado?: boolean;
  motivoDesabilitado?: string;
  /** Só exibe, sem permitir troca (ex.: perfil transportadora). */
  somenteLeitura?: boolean;
  carregando?: boolean;
  textoVazio?: string;
  onAdicionar?: () => void;
  rotuloAdicionar?: string;
}

/** Card de contexto que é, ele mesmo, um seletor com busca. */
export function CardSeletor<T>({
  icone,
  rotulo,
  placeholder,
  opcoes,
  selecionado,
  onSelecionar,
  obterChave,
  obterTitulo,
  obterDetalhe,
  obterTextoBusca,
  desabilitado,
  motivoDesabilitado,
  somenteLeitura,
  carregando,
  textoVazio = "Nada encontrado.",
  onAdicionar,
  rotuloAdicionar,
}: CardSeletorProps<T>) {
  const [aberto, setAberto] = useState(false);
  const interativo = !somenteLeitura && !desabilitado;
  const detalhe = selecionado ? obterDetalhe?.(selecionado) : motivoDesabilitado;

  const conteudo = (
    <>
      <span
        className={cn(
          "tw:flex tw:size-9 tw:shrink-0 tw:items-center tw:justify-center tw:rounded-md tw:[&_svg]:size-4",
          selecionado ? "tw:bg-primary/10 tw:text-primary" : "tw:bg-muted tw:text-muted-foreground",
        )}
      >
        {icone}
      </span>
      <span className="tw:flex tw:min-w-0 tw:flex-1 tw:flex-col tw:text-left">
        <span className="tw:text-xs tw:text-muted-foreground">{rotulo}</span>
        <span
          className={cn(
            "tw:truncate tw:text-sm tw:font-semibold",
            !selecionado && "tw:font-normal tw:text-muted-foreground",
          )}
        >
          {carregando ? "Carregando…" : selecionado ? obterTitulo(selecionado) : placeholder}
        </span>
        {detalhe && (
          <span className="tw:truncate tw:text-xs tw:text-muted-foreground">{detalhe}</span>
        )}
      </span>
    </>
  );

  return (
    <div
      className={cn(
        "tw:flex tw:items-stretch tw:gap-1 tw:rounded-xl tw:border tw:bg-card tw:p-1 tw:shadow-xs",
        desabilitado && "tw:opacity-60",
      )}
    >
      {interativo ? (
        <Popover open={aberto} onOpenChange={setAberto}>
          <PopoverTrigger asChild>
            <button
              type="button"
              className="tw:flex tw:min-w-0 tw:flex-1 tw:items-center tw:gap-3 tw:rounded-lg tw:p-2 tw:outline-none tw:transition-colors tw:hover:bg-muted/60 tw:focus-visible:ring-3 tw:focus-visible:ring-ring/50"
            >
              {conteudo}
              <ChevronsUpDown className="tw:size-4 tw:shrink-0 tw:text-muted-foreground" />
            </button>
          </PopoverTrigger>
          <PopoverContent className="tw:w-(--radix-popover-trigger-width) tw:min-w-72 tw:p-0" align="start">
            <Command>
              <CommandInput placeholder={`Buscar ${rotulo.toLowerCase()}…`} />
              <CommandList>
                <CommandEmpty>{textoVazio}</CommandEmpty>
                <CommandGroup>
                  {opcoes.map((item) => {
                    const chave = obterChave(item);
                    const ativo = selecionado !== null && obterChave(selecionado) === chave;
                    const detalheItem = obterDetalhe?.(item);
                    return (
                      <CommandItem
                        key={chave}
                        value={`${chave} ${obterTitulo(item)} ${obterTextoBusca?.(item) ?? ""}`}
                        onSelect={() => {
                          onSelecionar(ativo ? null : item);
                          setAberto(false);
                        }}
                      >
                        <span className="tw:flex tw:min-w-0 tw:flex-1 tw:flex-col">
                          <span className="tw:truncate">{obterTitulo(item)}</span>
                          {detalheItem && (
                            <span className="tw:truncate tw:text-xs tw:text-muted-foreground">
                              {detalheItem}
                            </span>
                          )}
                        </span>
                        <Check className={cn("tw:size-4", ativo ? "tw:opacity-100" : "tw:opacity-0")} />
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      ) : (
        <div className="tw:flex tw:min-w-0 tw:flex-1 tw:items-center tw:gap-3 tw:p-2">{conteudo}</div>
      )}

      {onAdicionar && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="tw:h-auto tw:self-stretch"
              onClick={onAdicionar}
              disabled={desabilitado}
              aria-label={rotuloAdicionar}
            >
              <Plus />
            </Button>
          </TooltipTrigger>
          <TooltipContent>{rotuloAdicionar}</TooltipContent>
        </Tooltip>
      )}
    </div>
  );
}
