export interface ISite {
  idcSite?: number;
  idcEmpresa?: number;
  codigoSite: string;
  nomeSite?: string;
  latitude?: string;
  longitude?: string;
  endereco?: string;
  descricaoSite?: string;
  numero?: string;
  bairro?: string;
  complemento?: string;
  imagemTotem?: string;
  horaInicioOperacao?: string;
  horaFimOperacao?: string;
  horaInicioAlmoco?: string;
  horaFimAlmoco?: string;
  tempoMaxEspera?: number;
  tempoToleranciaAgendamento_Antes?: number;
  tempoToleranciaAgendamento_Depois?: number;
  capacidadeMaxVeiculoCarga?: number;
  capacidadeMaxVeiculoEspera?: number;
  quantitadeAtualVeiculoCarga?: number;
  quantitadeAtualVeiculoEspera?: number;
  capacidadeCarga?: number;
  capacidadeDescarga?: number;
  capacidadeAgendamento?: number;
  diasOperacao?: number[];
  /** Os agendamentos deste site são avisados ao WMS. */
  temConectorWms?: boolean;
}
