import type { Recuento } from './contar-intentos.js';

const FALLOS_PARA_AVISAR = 2;
const MS_POR_HORA = 60 * 60 * 1000;

interface Fallo {
  haAgotadoLosLibres: boolean;
  ahora: Date;
}

export function contarFalloDelCodigo(
  anterior: Recuento,
  { haAgotadoLosLibres, ahora }: Fallo,
): { hayQueAvisar: boolean; recuento: Recuento } {
  const estaOlvidado = ahora.getTime() - anterior.actualizadoEn.getTime() >= MS_POR_HORA;
  const fallos = estaOlvidado ? 1 : anterior.fallos + 1;
  const sinAvisarHasta = anterior.siguienteIntentoEn;
  const yaSeHaAvisado = sinAvisarHasta !== null && ahora < sinAvisarHasta;
  const hayQueAvisar = !yaSeHaAvisado && (haAgotadoLosLibres || fallos >= FALLOS_PARA_AVISAR);
  const siguienteIntentoEn = hayQueAvisar
    ? new Date(ahora.getTime() + MS_POR_HORA)
    : sinAvisarHasta;
  return { hayQueAvisar, recuento: { fallos, siguienteIntentoEn, actualizadoEn: ahora } };
}
