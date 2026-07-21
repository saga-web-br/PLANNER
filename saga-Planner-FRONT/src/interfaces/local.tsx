export interface ILocal {
    idcLocal?: number;
    idcTipoLocal?: number;
    tipoLocal?: string;
    nomeSite: string;
    codigoLocal: string;
    nomeLocal: string;
    latitude: string;
    longitude: string;
    quantidadeMaxVeiculo?: number;
    quantidadeAtualVeiculo?: number;
    nroSequenciaEntrada?: number; 
    idcSite?: number;   
  };

  export interface ITipoLocal {
    idcTipoLocal: number;
    nomeTipoLocal: string;
    tipoCargaEspera: number;
    idcTipoOperacao: number;
  }

  export interface ITipoLocalPortaria {
    idcTipoLocal: number;
    nomeTipoLocal: string;
    quantidadeMaximaVeiculos: number;
    quantidadeOperacoes: string;
    quantidadeTotalVeiculos: number;
  }