import { IRota } from "./rota";

export interface AgendamentoResponseDTO {
  idcAgendamento: number;
  idcSite: number;
  codigoAgendamento: string;
  data: string;
  nrosltmp?: number;
  idcTransportadora?: number;
  observacao?: string;
  situacaoAgendamento: number;
  idcTipoPedido: number;
  ordens?: Ordem[];
  veiculo?: Veiculo;
  motorista?: Motorista;
  idcLocal?: number;
  local?: LocalDTO;
  rota?: IRota;
  nomeRota?: string;
  idcRota?: number;
  dataInicioAtendimento?: Date;
  dataChegada?: Date;
  dataSaida?: Date;
  /** Aviso ao WMS: nulo = site sem conector, 1 = pendente, 2 = avisado. */
  situacaoWms?: number | null;
}
export interface AgendamentoPortariaDTO {
  idcAgendamento: number;
  codigoAgendamento: string;
  data: string;
  dataChegada: string;
  nomeMotorista: string;
  carteiraHabilitacao: string;
  placaVeiculo: string;
  nomeModeloVeiculo: string;
  situacao: number;
  tipoPedido: number;
  nomeTransportadora: string;
  idcTransportadora: number;
  nomeLocal: string;
}

export interface Agendamento {
  idcAgendamento: number;
  idcSite: number;
  codigoAgendamento: string;
  data: string;
  nrosltmp?: number;
  idcTransportadora?: number;
  observacao?: string;
  situacaoAgendamento: number;
  idcTipoPedido: number;
  idcVeiculo?: number;
  idcMotorista?: number;
  idcRota?: number;
  IDCUsuarioCriacao?: number;
  idcFluxoOperacao?: number;
  idcOrdens?: number[];
  idcLocal?: number;
}

export interface Ordem {
  idcOrdem?: number;
  idcSite: number;
  idcLoteWMS: number;
  numero: string;
  data: string;
  idcProprietario?: number;
  idcTransportadora: number;
  peso: number;
  numeroVolume: number;
  valor: number;
  observacao?: string;
  tipoOperacao: number;
  tipoOperacaoNome?: string;
  idcLocalPrevisto?: number;
  numeroAgrupamento?: string;
  idcRota?: number;
  nomeRota?: string;
  idcAgendamento?: number;
  nomeTransportadora?: string;
  nomeLocal?: string;
  status?: number;
  quantidadeSKU: number;
  idcUsuarioCriacao?: number;
  idcFluxoOperacao?: number;
}

export interface Veiculo {
  idcVeiculo: number;
  idcEmpresa: number;
  idcTipoVeiculo: number;
  idcModeloVeiculo: number;
  idcProprietario: number;
  idcTransportadora: number;
  idcSituacaoVeiculo: number;
  idcAgendamento?: number;
  placaVeiculo: string;
  codigoBrr: string;
  anoFabricacao: string;
  anoModelo: string;
  pesoTara: number;
  codigoDst: number;
  idcUf: number;
  cor: string;
  nomeTipoVeiculo: string;
  nomeModeloVeiculo: string;
  nomeTransportadora: string;
  nomeSituacaoVeiculo: string;
  pesoMax: number;
  valorMax: number;
  volumeMax: number;
  ordemMax: number;
  siglaUF?: string;
}

export interface Motorista {
  idcMotorista: number;
  nomeMotorista: string;
  dataCriacao: Date;
  dataValidade: Date;
  numeroCelular1: string;
  numeroCelular2: string;
  email: string;
  carteiraHabilitacao: string;
  observacao: string;
  descricaoCarteiraHabilitacao: string;
  isAtividade: boolean;
  idcEmpresa: number;
  codigoAtivo: number;
}

export interface LocalDTO {
  idcLocal: number;
  idcSite: number;
  idcTipoLocal: number;
  codigoLocal: string;
  nomeLocal: string;
  latitude: string;
  longitude: string;
  quantidadeAtualVeiculo: number;
  quantidadeMaxVeiculo: number;
  nroSequenciaEntrada: number;
  tipoCargaEspera?: "carga" | "espera";
  tipoLocal: string;
  ocupado: boolean;
}

export interface TipoLocalDTO {
  idcTipoLocal: number;
  nomeLocal: string;
}

export const situacaoOpcoes = [
  { value: 1, label: "Aguardando Confirmação" },
  { value: 2, label: "Confirmado" },
  { value: 3, label: "Cancelado" },
  { value: 4, label: "Aguardando" },
  { value: 5, label: "Em Atendimento" },
  { value: 6, label: "Finalizado" },
];

export interface FiltrosAgendamento {
  tipo: string[];
  transportadora: number[];
  proprietario: string[];
}
