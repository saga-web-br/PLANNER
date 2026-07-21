export interface ISituacao {
    idcSituacaoUsuario: number;
    nomeSituacaoUsuario: string;
  }
  
  export interface ITipo {
    idcTipoUsuario: number;
    nomeTipoUsuario: string;
  }

  export type User = {
    idcUsuario: number;
    idcEmpresa: number;
    codigoUsuario: string;
    idcTipoUsuario: number;
    idcSituacaoUsuario: number;
    nomeUsuario: string;
    dataCriacao: Date;
    emailNotificacao: string;
  };
  