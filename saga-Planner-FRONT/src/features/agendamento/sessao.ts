import { PerfilUsuario, type Sessao } from "./types";

const numero = (chave: string) => Number(localStorage.getItem(chave) || 0);

/**
 * Lê a sessão do localStorage no momento da chamada.
 * `services/globals` lê no carregamento do módulo e pode ficar desatualizado após um novo login.
 */
export function lerSessao(): Sessao {
  const idTipoUsuario = numero("TIPOUSUARIO");
  return {
    idcSite: numero("SITE_ID"),
    idEmpresa: numero("ID_EMPRESA"),
    idUsuario: numero("USUARIOID"),
    idTipoUsuario,
    idTransportadora:
      idTipoUsuario === PerfilUsuario.Transportadora
        ? numero("ID_TRANSPORTADORA")
        : null,
  };
}
