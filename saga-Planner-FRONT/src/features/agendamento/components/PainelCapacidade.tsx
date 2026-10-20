import { cn } from "cn";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FORMATO_LIMITE, formatarNumero } from "../format";
import type { IVeiculo, Totais, UsoCapacidade } from "../types";

interface PainelCapacidadeProps {
  veiculo: IVeiculo | null;
  uso: UsoCapacidade[];
  totais: Totais;
}

/** Soma dos pedidos selecionados contra os limites do veículo. */
export function PainelCapacidade({ veiculo, uso, totais }: PainelCapacidadeProps) {
  return (
    <Card className="tw:gap-4">
      <CardHeader>
        <CardTitle className="tw:text-base tw:font-semibold">Resumo da seleção</CardTitle>
        <CardDescription>
          {veiculo
            ? `Capacidade de ${veiculo.placaVeiculo} · ${veiculo.nomeModeloVeiculo}`
            : "Selecione um veículo para comparar com a capacidade."}
        </CardDescription>
      </CardHeader>
      <CardContent className="tw:flex tw:flex-col tw:gap-3">
        {uso.map((item) => (
          <BarraCapacidade key={item.chave} item={item} comVeiculo={veiculo !== null} />
        ))}
        <p className="tw:text-xs tw:text-muted-foreground">
          {formatarNumero(totais.sku)} SKU nos pedidos selecionados
        </p>
      </CardContent>
    </Card>
  );
}

function BarraCapacidade({ item, comVeiculo }: { item: UsoCapacidade; comVeiculo: boolean }) {
  const formatar = FORMATO_LIMITE[item.chave];
  const percentual =
    item.limite === null ? (item.excedido ? 100 : 0) : Math.min(100, (item.atual / item.limite) * 100);
  const excesso = item.limite !== null && item.excedido ? item.atual - item.limite : 0;

  return (
    <div>
      <div className="tw:mb-1.5 tw:flex tw:items-baseline tw:justify-between tw:gap-2">
        <span className="tw:text-xs tw:font-medium tw:tracking-wide tw:text-muted-foreground tw:uppercase">
          {item.rotulo}
        </span>
        <span className="tw:flex tw:items-baseline tw:gap-1 tw:tabular-nums">
          <span
            className={cn(
              "tw:text-base tw:font-semibold tw:text-foreground",
              item.excedido && "tw:text-destructive",
            )}
          >
            {formatar(item.atual)}
          </span>
          {comVeiculo && (
            <span className="tw:text-xs tw:text-muted-foreground">
              {item.limite === null ? "sem limite cadastrado" : `/ ${formatar(item.limite)}`}
            </span>
          )}
        </span>
      </div>
      <div className="tw:h-1.5 tw:overflow-hidden tw:rounded-full tw:bg-muted">
        <div
          className={cn(
            "tw:h-full tw:rounded-full tw:transition-[width]",
            item.excedido ? "tw:bg-destructive" : percentual > 85 ? "tw:bg-warning" : "tw:bg-primary",
          )}
          style={{ width: `${comVeiculo ? percentual : 0}%` }}
        />
      </div>
      {excesso > 0 && (
        <p className="tw:mt-1 tw:text-xs tw:text-destructive">Excede em {formatar(excesso)}</p>
      )}
    </div>
  );
}
