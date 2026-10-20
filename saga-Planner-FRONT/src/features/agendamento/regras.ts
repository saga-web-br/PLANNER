/**
 * Regras de negócio do agendamento, sem React e sem I/O.
 * Espelham as validações do servidor (AgendamentoRepository.ValidarAgendamento) para que a tela
 * só ofereça o que a API aceita.
 */
import type {
  FluxoOperacao,
  ISite,
  IVeiculo,
  MotivoIndisponivel,
  Motorista,
  OpcaoAgrupada,
  Ordem,
  Pendencia,
  Resolucao,
  Slot,
  Totais,
  UsoCapacidade,
} from "./types";

// ---------------------------------------------------------------- totais / capacidade

export function calcularTotais(ordens: Ordem[]): Totais {
  return ordens.reduce<Totais>(
    (acc, o) => ({
      pedidos: acc.pedidos + 1,
      peso: acc.peso + (o.peso || 0),
      volumes: acc.volumes + (o.numeroVolume || 0),
      valor: acc.valor + (o.valor || 0),
      sku: acc.sku + (o.quantidadeSKU || 0),
    }),
    { pedidos: 0, peso: 0, volumes: 0, valor: 0, sku: 0 },
  );
}

/**
 * Compara os totais com os limites do modelo do veículo.
 * Limite não cadastrado (vazio/zero) bloqueia, como na tela legada: o agendamento não pode
 * ser validado contra um limite desconhecido.
 */
export function calcularUsoCapacidade(totais: Totais, veiculo: IVeiculo | null): UsoCapacidade[] {
  const limite = (valor?: number) => (valor && valor > 0 ? valor : null);
  const item = (
    chave: UsoCapacidade["chave"],
    rotulo: string,
    atual: number,
    max: number | null,
  ): UsoCapacidade => ({
    chave,
    rotulo,
    atual,
    limite: max,
    excedido: veiculo !== null && atual > 0 && (max === null || atual > max),
  });

  return [
    item("pedidos", "Pedidos", totais.pedidos, limite(veiculo?.ordemMax)),
    item("peso", "Peso", totais.peso, limite(veiculo?.pesoMax)),
    item("volumes", "Volumes", totais.volumes, limite(veiculo?.volumeMax)),
    item("valor", "Valor", totais.valor, limite(veiculo?.valorMax)),
  ];
}

// ---------------------------------------------------------------- rota / fluxo

function agrupar(
  ordens: Ordem[],
  obterId: (o: Ordem) => number | undefined,
  obterNome: (o: Ordem, id: number) => string,
): Resolucao {
  const grupos = new Map<number, OpcaoAgrupada>();
  for (const ordem of ordens) {
    const id = obterId(ordem);
    if (!id) continue;
    const grupo = grupos.get(id) ?? { id, nome: obterNome(ordem, id), quantidade: 0 };
    grupo.quantidade++;
    grupos.set(id, grupo);
  }

  const opcoes = [...grupos.values()].sort((a, b) => b.quantidade - a.quantidade);
  if (opcoes.length === 0) return { status: "ausente" };
  if (opcoes.length === 1) return { status: "unica", opcao: opcoes[0] };
  return { status: "divergente", opcoes };
}

export const resolverRota = (ordens: Ordem[]) =>
  agrupar(
    ordens,
    (o) => o.idcRota,
    (o, id) => o.nomeRota || `Rota ${id}`,
  );

export function resolverFluxo(ordens: Ordem[], fluxos: FluxoOperacao[]) {
  const nomes = new Map(fluxos.map((f) => [f.idcFluxoOperacao, f.nomeFluxoOperacao]));
  return agrupar(
    ordens,
    (o) => o.idcFluxoOperacao,
    (_, id) => nomes.get(id) || `Fluxo ${id}`,
  );
}

// ---------------------------------------------------------------- horário

/** "07:00" ou "07:00:00" -> minutos desde 00:00. */
function paraMinutos(hora?: string): number | null {
  if (!hora) return null;
  const [h, m] = hora.split(":").map(Number);
  return Number.isFinite(h) ? h * 60 + (m || 0) : null;
}

const doisDigitos = (n: number) => String(n).padStart(2, "0");

export function combinarDataHora(dia: Date, hora: string): Date {
  const [h, m] = hora.split(":").map(Number);
  const resultado = new Date(dia);
  resultado.setHours(h, m || 0, 0, 0);
  return resultado;
}

/** Mesmas condições de recusa do servidor. Note que o horário exato de início do expediente é recusado. */
export function validarHorario(
  site: ISite | null,
  dataHora: Date,
  agora: Date = new Date(),
): MotivoIndisponivel | null {
  if (dataHora < agora) return "passado";

  const minutos = dataHora.getHours() * 60 + dataHora.getMinutes();
  const inicio = paraMinutos(site?.horaInicioOperacao);
  const fim = paraMinutos(site?.horaFimOperacao);
  if (inicio !== null && fim !== null && (minutos <= inicio || minutos >= fim)) {
    return "fora-expediente";
  }

  const almocoInicio = paraMinutos(site?.horaInicioAlmoco);
  const almocoFim = paraMinutos(site?.horaFimAlmoco);
  if (
    almocoInicio !== null &&
    almocoFim !== null &&
    minutos >= almocoInicio &&
    minutos <= almocoFim
  ) {
    return "almoco";
  }

  return null;
}

/** Horários cheios do dia dentro do expediente; almoço e horários passados vêm marcados. */
export function gerarSlots(site: ISite | null, dia: Date, agora: Date = new Date()): Slot[] {
  return Array.from({ length: 24 }, (_, h) => `${doisDigitos(h)}:00`)
    .map((hora) => ({ hora, motivo: validarHorario(site, combinarDataHora(dia, hora), agora) }))
    .filter((slot) => slot.motivo !== "fora-expediente");
}

export const ROTULO_MOTIVO: Record<MotivoIndisponivel, string> = {
  "fora-expediente": "Fora do expediente do CD",
  almoco: "Horário de almoço do CD",
  passado: "Horário já passou",
};

/**
 * O servidor grava `data` como horário local; a tela legada envia o horário local com sufixo Z.
 * Mantido igual para não deslocar os agendamentos existentes.
 */
export function paraISOLocal(data: Date): string {
  return new Date(data.getTime() - data.getTimezoneOffset() * 60000).toISOString();
}

// ---------------------------------------------------------------- o que falta para agendar

export interface EstadoAgendamento {
  temTransportadora: boolean;
  veiculo: IVeiculo | null;
  motorista: Motorista | null;
  quantidadeSelecionada: number;
  usoCapacidade: UsoCapacidade[];
  dataHora: Date | null;
  motivoHorario: MotivoIndisponivel | null;
}

export function listarPendencias(estado: EstadoAgendamento): Pendencia[] {
  const pendencias: Pendencia[] = [];
  if (!estado.temTransportadora) {
    pendencias.push({ id: "transportadora", mensagem: "Selecione a transportadora" });
  }
  if (estado.quantidadeSelecionada === 0) {
    pendencias.push({ id: "pedidos", mensagem: "Selecione ao menos um pedido" });
  }
  if (!estado.veiculo) pendencias.push({ id: "veiculo", mensagem: "Selecione o veículo" });
  if (!estado.motorista) pendencias.push({ id: "motorista", mensagem: "Selecione o motorista" });

  for (const uso of estado.usoCapacidade.filter((u) => u.excedido)) {
    pendencias.push({
      id: `capacidade-${uso.chave}`,
      mensagem:
        uso.limite === null
          ? `Veículo sem limite de ${uso.rotulo.toLowerCase()} cadastrado`
          : `${uso.rotulo} acima da capacidade do veículo`,
    });
  }

  if (!estado.dataHora) {
    pendencias.push({ id: "horario", mensagem: "Escolha um horário" });
  } else if (estado.motivoHorario) {
    pendencias.push({ id: "horario", mensagem: ROTULO_MOTIVO[estado.motivoHorario] });
  }
  return pendencias;
}
