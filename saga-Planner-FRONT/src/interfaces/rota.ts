export interface IFaixaCep {
    idcRotaCep: number;
    idcRota: number;
    codigoCepInicial: string;
    codigoCepFinal: string;
  }
  
  export interface IRota {
    idcRota: number;
    idcTransportadora: number;
    codigoRota: string;
    nomeRota: string;
    codigoProprietario: string;
    nomeTransportadora: string;
    faixasCep: IFaixaCep[];
  }
  