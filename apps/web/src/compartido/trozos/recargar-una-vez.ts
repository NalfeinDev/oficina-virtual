import { leerProgramaEnMarcha } from './version-publicada';

const YA_RECARGADO = 'programa-recargado';

export function recargarUnaVez(): boolean {
  const programa = leerProgramaEnMarcha();
  if (sessionStorage.getItem(YA_RECARGADO) === programa) return false;
  sessionStorage.setItem(YA_RECARGADO, programa);
  location.reload();
  return true;
}
