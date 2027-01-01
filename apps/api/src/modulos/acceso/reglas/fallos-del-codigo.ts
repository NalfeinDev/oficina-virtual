import type { Recuento } from './contar-intentos.js';

const FALLOS_PARA_AVISAR = 2;
const MS_DE_UN_DIA = 24 * 60 * 60 * 1000;

interface Fallo {
  haLlegadoAlLimite: boolean;
  ahora: Date;
}

export function contarFalloDelCodigo(
  anterior: Recuento,
  { haLlegadoAlLimite, ahora }: Fallo,
): { hayQueAvisar: boolean; recuento: Recuento } {
  const estaOlvidado = ahora.getTime() - anterior.actualizadoEn.getTime() >= MS_DE_UN_DIA;
  const fallos = estaOlvidado ? 1 : anterior.fallos + 1;
  const sinAvisarHasta = anterior.siguienteIntentoEn;
  const yaSeHaAvisado = sinAvisarHasta !== null && ahora < sinAvisarHasta;
  const hayQueAvisar = !yaSeHaAvisado && (haLlegadoAlLimite || fallos >= FALLOS_PARA_AVISAR);
  const siguienteIntentoEn = hayQueAvisar
    ? new Date(ahora.getTime() + MS_DE_UN_DIA)
    : sinAvisarHasta;
  return { hayQueAvisar, recuento: { fallos, siguienteIntentoEn, actualizadoEn: ahora } };
}
