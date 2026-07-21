export interface IVeiculo {
    idcVeiculo: number;
    idcTipoVeiculo?: number;
    idcModeloVeiculo?: number;
    idcTransportadora: number;
    idcEmpresa?: number;
    idcSituacaoVeiculo: number;
    placaVeiculo: string;
    codigoBrr: string;
    anoFabricacao: string;
    anoModelo: string;
    pesoTara: number;
    siglaUF: string;
    cor: string;
    nomeTipoVeiculo: string;
    nomeModeloVeiculo: string;
    nomeTransportadora: string;
    nomeSituacaoVeiculo: string;
    pesoMax?: number;
    valorMax?: number;
    volumeMax?: number;
    ordemMax?: number;
  };
  
  export interface ISituacao {
    idcSituacaoVeiculo: number;
    nomeSituacaoVeiculo: string;
  }
  
  export interface ITipo {
    idcTipoVeiculo: number;
    nomeTipoVeiculo: string;
  }
  
  export interface IModelo {
    idcModeloVeiculo: number;
    nomeModeloVeiculo: string;
  }
  
  export interface IProprietario {
    idcProprietario: number;
    nomeProprietario: string;
  }
  
  export interface ITransportadora {
    idcEmpresa: number;
    idcTransportadora: number;
    nomeTransportadora: string;
  }