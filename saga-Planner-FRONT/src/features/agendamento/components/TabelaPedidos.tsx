import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Plus, Search, X } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatarData, formatarMoeda, formatarNumero, formatarPeso } from "../format";
import { OPCOES_POR_PAGINA } from "../hooks/useOrdensPendentes";
import { ROTULO_TIPO_OPERACAO, TipoOperacao, type FluxoOperacao, type Ordem } from "../types";

interface TabelaPedidosProps {
  habilitada: boolean;
  tipo: TipoOperacao;
  onTipo: (tipo: TipoOperacao) => void;
  ordens: Ordem[];
  carregando: boolean;
  fluxos: FluxoOperacao[];

  busca: string;
  onBuscar: (termo: string) => void;

  pagina: number;
  totalPaginas: number;
  total: number;
  porPagina: number;
  onPagina: (pagina: number) => void;
  onPorPagina: (quantidade: number) => void;

  estaSelecionada: (idcOrdem?: number) => boolean;
  onAlternar: (ordem: Ordem) => void;
  onDefinirVarias: (ordens: Ordem[], selecionar: boolean) => void;
  onNovoPedido: () => void;
  /** Linha de filtros, abaixo da busca. */
  filtros: ReactNode;
}

const COLUNAS = 10;

export function TabelaPedidos(p: TabelaPedidosProps) {
  const [termo, setTermo] = useState(p.busca);
  useEffect(() => setTermo(p.busca), [p.busca]);

  const nomesFluxo = useMemo(
    () => new Map(p.fluxos.map((f) => [f.idcFluxoOperacao, f.nomeFluxoOperacao])),
    [p.fluxos],
  );

  const selecionadasNaPagina = p.ordens.filter((o) => p.estaSelecionada(o.idcOrdem)).length;
  const marcarTodas =
    p.ordens.length > 0 && selecionadasNaPagina === p.ordens.length
      ? true
      : selecionadasNaPagina > 0
        ? "indeterminate"
        : false;

  return (
    <Card className="tw:min-w-0 tw:gap-0 tw:py-0">
      <CardHeader className="tw:gap-3 tw:border-b tw:py-4">
        <div className="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-3">
          <div className="tw:flex tw:items-center tw:gap-3">
            <CardTitle className="tw:text-base tw:font-semibold">Pedidos pendentes</CardTitle>
            {/* Mesmo visual das abas da Disponibilidade; aqui só controla o filtro, sem conteúdo. */}
            <Tabs value={String(p.tipo)} onValueChange={(valor) => p.onTipo(Number(valor) as TipoOperacao)}>
              <TabsList>
                {Object.values(TipoOperacao).map((tipo) => (
                  <TabsTrigger key={tipo} value={String(tipo)} className="tw:px-4">
                    {ROTULO_TIPO_OPERACAO[tipo]}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
        </div>

        <div className="tw:flex tw:flex-wrap tw:items-center tw:gap-2">
          <form
            className="tw:relative tw:min-w-60 tw:flex-1"
            onSubmit={(e) => {
              e.preventDefault();
              p.onBuscar(termo);
            }}
          >
            <Search className="tw:pointer-events-none tw:absolute tw:top-1/2 tw:left-3 tw:size-4 tw:-translate-y-1/2 tw:text-muted-foreground" />
            <Input
              className="tw:pr-9 tw:pl-9"
              placeholder="Buscar pelo número do pedido e tecle Enter"
              value={termo}
              onChange={(e) => setTermo(e.target.value)}
              disabled={!p.habilitada}
            />
            {p.busca && (
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                className="tw:absolute tw:top-1/2 tw:right-2 tw:-translate-y-1/2"
                onClick={() => p.onBuscar("")}
                aria-label="Limpar busca"
              >
                <X />
              </Button>
            )}
          </form>
          <Button variant="outline" onClick={p.onNovoPedido} disabled={!p.habilitada}>
            <Plus data-icon="inline-start" />
            Cadastrar pedido
          </Button>
        </div>

        {p.filtros}
      </CardHeader>

      <CardContent className="tw:p-0">
        <div className="tw:overflow-x-auto">
          <table className="tw:w-full tw:text-left tw:text-sm">
            <thead className="tw:border-b tw:bg-muted tw:text-xs tw:text-muted-foreground tw:uppercase tw:tracking-wide">
              <tr>
                <th className="tw:w-10 tw:px-4 tw:py-2">
                  <Checkbox
                    aria-label="Selecionar pedidos desta página"
                    checked={marcarTodas}
                    disabled={p.ordens.length === 0}
                    onCheckedChange={(v) => p.onDefinirVarias(p.ordens, v === true)}
                  />
                </th>
                <th className="tw:px-3 tw:py-2 tw:font-medium">Número</th>
                <th className="tw:px-3 tw:py-2 tw:font-medium" title="Pedidos do mesmo agrupamento são marcados juntos">Agrup.</th>
                <th className="tw:px-3 tw:py-2 tw:font-medium">Rota</th>
                <th className="tw:px-3 tw:py-2 tw:font-medium">Fluxo</th>
                <th className="tw:px-3 tw:py-2 tw:font-medium">Data</th>
                <th className="tw:px-3 tw:py-2 tw:text-right tw:font-medium">Vol.</th>
                <th className="tw:px-3 tw:py-2 tw:text-right tw:font-medium">SKU</th>
                <th className="tw:px-3 tw:py-2 tw:text-right tw:font-medium">Peso</th>
                <th className="tw:px-4 tw:py-2 tw:text-right tw:font-medium">Valor</th>
              </tr>
            </thead>
            <tbody>
              {p.carregando ? (
                Array.from({ length: 5 }, (_, i) => (
                  <tr key={i} className="tw:border-b">
                    <td colSpan={COLUNAS} className="tw:px-4 tw:py-3">
                      <Skeleton className="tw:h-5 tw:w-full" />
                    </td>
                  </tr>
                ))
              ) : p.ordens.length === 0 ? (
                <tr>
                  <td colSpan={COLUNAS} className="tw:px-4 tw:py-10 tw:text-center tw:text-muted-foreground">
                    {mensagemVazia(p)}
                  </td>
                </tr>
              ) : (
                p.ordens.map((ordem) => {
                  const selecionada = p.estaSelecionada(ordem.idcOrdem);
                  const fluxo = ordem.idcFluxoOperacao
                    ? nomesFluxo.get(ordem.idcFluxoOperacao)
                    : undefined;
                  return (
                    <tr
                      key={ordem.idcOrdem}
                      onClick={() => p.onAlternar(ordem)}
                      className={cn(
                        "tw:cursor-pointer tw:border-b tw:transition-colors tw:last:border-0 tw:hover:bg-muted/50",
                        selecionada &&
                          "tw:bg-accent tw:shadow-[inset_3px_0_0_var(--primary)] tw:hover:bg-accent",
                      )}
                    >
                      <td className="tw:px-4 tw:py-2.5" onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                          checked={selecionada}
                          onCheckedChange={() => p.onAlternar(ordem)}
                          aria-label={`Selecionar pedido ${ordem.numero}`}
                        />
                      </td>
                      <td className="tw:px-3 tw:py-2.5 tw:font-semibold">{ordem.numero}</td>
                      <td className="tw:px-3 tw:py-2.5 tw:text-muted-foreground">
                        {ordem.numeroAgrupamento?.trim() || "—"}
                      </td>
                      <td className="tw:px-3 tw:py-2.5">
                        {ordem.nomeRota ?? <Indefinido texto="Sem rota" />}
                      </td>
                      <td className="tw:px-3 tw:py-2.5">
                        {fluxo ?? <Indefinido texto="Sem fluxo" />}
                      </td>
                      <td className="tw:px-3 tw:py-2.5 tw:text-muted-foreground">
                        {formatarData(ordem.data)}
                      </td>
                      <td className="tw:px-3 tw:py-2.5 tw:text-right tw:tabular-nums">
                        {formatarNumero(ordem.numeroVolume)}
                      </td>
                      <td className="tw:px-3 tw:py-2.5 tw:text-right tw:tabular-nums">
                        {formatarNumero(ordem.quantidadeSKU)}
                      </td>
                      <td className="tw:px-3 tw:py-2.5 tw:text-right tw:font-medium tw:tabular-nums">
                        {formatarPeso(ordem.peso)}
                      </td>
                      <td className="tw:px-4 tw:py-2.5 tw:text-right tw:font-medium tw:tabular-nums">
                        {formatarMoeda(ordem.valor)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <Rodape {...p} />
      </CardContent>
    </Card>
  );
}

function Indefinido({ texto }: { texto: string }) {
  return <span className="tw:text-warning tw:italic">{texto}</span>;
}

function mensagemVazia(p: TabelaPedidosProps) {
  if (!p.habilitada) return "Selecione uma transportadora para ver os pedidos pendentes.";
  if (p.busca) return `Nenhum pedido pendente com o número "${p.busca}".`;
  const tipo = ROTULO_TIPO_OPERACAO[p.tipo].toLowerCase();
  return `Nenhum pedido de ${tipo} pendente com estes filtros.`;
}

function Rodape(p: TabelaPedidosProps) {
  if (!p.habilitada || p.total === 0) return null;
  return (
    <div className="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-3 tw:border-t tw:px-4 tw:py-2 tw:text-sm tw:text-muted-foreground">
      <span>
        {p.total} pendente{p.total > 1 ? "s" : ""} no total
      </span>
      <div className="tw:flex tw:items-center tw:gap-3">
        <label className="tw:flex tw:items-center tw:gap-2">
          Linhas
          <select
            className="tw:h-8 tw:rounded-md tw:border tw:bg-background tw:px-2 tw:text-foreground"
            value={p.porPagina}
            onChange={(e) => p.onPorPagina(Number(e.target.value))}
          >
            {OPCOES_POR_PAGINA.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <span className="tw:tabular-nums">
          {p.pagina + 1} de {p.totalPaginas}
        </span>
        <div className="tw:flex tw:gap-1">
          <Button
            variant="outline"
            size="icon-sm"
            disabled={p.pagina === 0}
            onClick={() => p.onPagina(p.pagina - 1)}
            aria-label="Página anterior"
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            disabled={p.pagina + 1 >= p.totalPaginas}
            onClick={() => p.onPagina(p.pagina + 1)}
            aria-label="Próxima página"
          >
            <ChevronRight />
          </Button>
        </div>
      </div>
    </div>
  );
}
