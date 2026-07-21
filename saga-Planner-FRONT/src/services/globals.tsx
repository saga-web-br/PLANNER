import { keyframes } from "@mui/system";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

export const siteID = Number(localStorage.getItem("SITE_ID"));
export const idEmpresa = Number(localStorage.getItem("ID_EMPRESA"));
export const idTipoUsuario = Number(localStorage.getItem("TIPOUSUARIO"));
export const idUsuario = Number(localStorage.getItem("USUARIOID"));
export const nomeEmpresa = String(localStorage.getItem("NOME_EMPRESA"));
export const nomeUsuario = String(localStorage.getItem("NOMEUSUARIO"));
export const idTransportadora = String(localStorage.getItem("ID_TRANSPORTADORA"));
export const getNomeSite = () => localStorage.getItem("SITE_NOME") ?? '';
export function extrairHora(dataHoraISO: string): string {
  return dataHoraISO ? dataHoraISO.slice(11, 16) : "";
}
export const MySwal = withReactContent(Swal);
export const girar = keyframes`
from {
  transform: rotate(0deg);
}
to {
  transform: rotate(360deg);
}
`;
