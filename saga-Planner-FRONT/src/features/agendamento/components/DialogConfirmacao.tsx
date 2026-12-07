import { CircleAlert, Info, LoaderCircle } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { formatarData, formatarPeso } from "../format";
import type { ConfirmacaoAgendamento, EtapaConfirmacao } from "../hooks/useConfirmacaoAgendamento";
import {
  ROTULO_TIPO_OPERACAO,
  TipoOperacao,
  type ITransportadora,
  type IVeiculo,
  type Motorista,
  type Totais,
} from "../types";

const ROTULO_ETAPA: Record<EtapaConfirmacao, string> = {
  salvando: "Salvando agendamento…",
  "avisando-wms": "Avisando o WMS…",
};

interface DialogConfirmacaoProps {
  confirmacao: ConfirmacaoAgendamento;
  transportadora: ITransportadora | null;
  veiculo: IVeiculo | null;
  motorista: Motorista | null;
  tipo: TipoOperacao;
  totais: Totais;
  dataHora: Date | null;
  hora: string | null;
}

export function DialogConfirmacao(p: DialogConfirmacaoProps) {
  const c = p.confirmacao;
  const podeConfirmar =
    !c.enviando && c.rota.selecionada !== null && c.fluxo.selecionada !== null;

  return (
    <Dialog open={c.aberto} onOpenChange={(aberto) => !aberto && c.fechar()}>
      <DialogContent className="tw:sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Confirmar agendamento</DialogTitle>
          <DialogDescription>Revise os dados antes de agendar.</DialogDescription>
        </DialogHeader>

        <dl className="tw:grid tw:grid-cols-2 tw:gap-x-6 tw:gap-y-2 tw:rounded-lg tw:border tw:bg-muted/30 tw:p-3 tw:text-sm">
          <Item rotulo="Data" valor={p.dataHora ? `${formatarData(p.dataHora)} às ${p.hora}` : "—"} />
          <Item
            rotulo="Tipo"
            valor={ROTULO_TIPO_OPERACAO[p.tipo]}
            className={p.tipo === TipoOperacao.Carga ? "tw:text-carga" : "tw:text-descarga"}
          />
          <Item rotulo="Transportadora" valor={p.transportadora?.nomeTransportadora} />
          <Item rotulo="Veículo" valor={p.veiculo?.placaVeiculo} />
          <Item rotulo="Motorista" valor={p.motorista?.nomeMotorista} />
          <Item
            rotulo="Pedidos"
            valor={`${p.totais.pedidos} · ${formatarPeso(p.totais.peso)}`}
          />
        </dl>

        <Escolha
          titulo="Rota"
          estado={c.rota}
          textoDivergente="Os pedidos têm rotas diferentes. Escolha a rota do agendamento."
          textoAusente="Nenhum pedido tem rota. Escolha uma rota da transportadora."
          textoSemOpcoes="A transportadora não tem rotas cadastradas. Não é possível agendar."
        />
        <Escolha
          titulo="Fluxo de operação"
          estado={c.fluxo}
          textoDivergente="Os pedidos têm fluxos diferentes. Escolha o fluxo do agendamento."
          textoAusente="Nenhum pedido tem fluxo. Escolha um fluxo da empresa."
          textoSemOpcoes="Não há fluxos de operação cadastrados para a empresa. Não é possível agendar."
        />

        <div className="tw:flex tw:flex-col tw:gap-2">
          <Label htmlFor="observacao-agendamento">Observações</Label>
          <Textarea
            id="observacao-agendamento"
            rows={3}
            value={c.observacao}
            onChange={(e) => c.setObservacao(e.target.value)}
          />
        </div>

        {c.erro && (
          <p className="tw:flex tw:gap-2 tw:rounded-md tw:bg-destructive/10 tw:p-3 tw:text-sm tw:text-destructive">
            <CircleAlert className="tw:mt-0.5 tw:size-4 tw:shrink-0" />
            {c.erro}
          </p>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={c.fechar} disabled={c.enviando}>
            Cancelar
          </Button>
          <Button onClick={c.confirmar} disabled={!podeConfirmar}>
            {c.etapa && <LoaderCircle className="tw:animate-spin" />}
            {c.etapa ? ROTULO_ETAPA[c.etapa] : "Confirmar agendamento"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Item({ rotulo, valor, className }: { rotulo: string; valor?: string; className?: string }) {
  return (
    <div className="tw:flex tw:min-w-0 tw:flex-col">
      <dt className="tw:text-xs tw:text-muted-foreground">{rotulo}</dt>
      <dd className={cn("tw:truncate tw:font-semibold", className)}>{valor || "—"}</dd>
    </div>
  );
}

function Escolha({
  titulo,
  estado,
  textoDivergente,
  textoAusente,
  textoSemOpcoes,
}: {
  titulo: string;
  estado: ConfirmacaoAgendamento["rota"];
  textoDivergente: string;
  textoAusente: string;
  textoSemOpcoes: string;
}) {
  const { resolucao, opcoes, selecionada, selecionar, carregando } = estado;

  if (resolucao.status === "unica") {
    return (
      <div className="tw:flex tw:items-baseline tw:justify-between tw:gap-3 tw:text-sm">
        <span className="tw:text-muted-foreground">{titulo}</span>
        <span className="tw:font-medium">{resolucao.opcao.nome}</span>
      </div>
    );
  }

  const divergente = resolucao.status === "divergente";
  return (
    <div className="tw:flex tw:flex-col tw:gap-2">
      <span className="tw:text-sm tw:font-medium">{titulo}</span>
      <p
        className={
          divergente
            ? "tw:flex tw:gap-2 tw:text-xs tw:text-warning"
            : "tw:flex tw:gap-2 tw:text-xs tw:text-muted-foreground"
        }
      >
        {divergente ? (
          <CircleAlert className="tw:size-4 tw:shrink-0" />
        ) : (
          <Info className="tw:size-4 tw:shrink-0" />
        )}
        {divergente ? textoDivergente : textoAusente}
      </p>
      {carregando ? (
        <Skeleton className="tw:h-16 tw:w-full" />
      ) : opcoes.length === 0 ? (
        <p className="tw:text-sm tw:text-destructive">{textoSemOpcoes}</p>
      ) : (
        <RadioGroup
          value={selecionada !== null ? String(selecionada) : ""}
          onValueChange={(v) => selecionar(Number(v))}
          className="tw:max-h-40 tw:overflow-y-auto"
        >
          {opcoes.map((opcao) => {
            const id = `${titulo}-${opcao.id}`;
            return (
              <div key={opcao.id} className="tw:flex tw:items-center tw:gap-2">
                <RadioGroupItem value={String(opcao.id)} id={id} />
                <Label htmlFor={id} className="tw:font-normal">
                  {opcao.nome}
                  {divergente && (
                    <span className="tw:text-muted-foreground">
                      {" "}· {opcao.quantidade} pedido{opcao.quantidade > 1 ? "s" : ""}
                    </span>
                  )}
                </Label>
              </div>
            );
          })}
        </RadioGroup>
      )}
    </div>
  );
}
