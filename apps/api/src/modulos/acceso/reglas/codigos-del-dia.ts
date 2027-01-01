import type { Recuento } from './contar-intentos.js';

const FALLOS_AL_DIA = 10;
const MS_DE_UN_DIA = 24 * 60 * 60 * 1000;

export function sumarFalloDelDia(
  anterior: Recuento,
  ahora: Date,
): { hayQueCerrar: boolean; recuento: Recuento } {
  const esOtroDia = ahora.getTime() - anterior.actualizadoEn.getTime() >= MS_DE_UN_DIA;
  const empiezaAhora = esOtroDia || anterior.fallos === 0;
  const fallos = empiezaAhora ? 1 : anterior.fallos + 1;
  return {
    hayQueCerrar: fallos >= FALLOS_AL_DIA,
    recuento: {
      fallos,
      siguienteIntentoEn: null,
      actualizadoEn: empiezaAhora ? ahora : anterior.actualizadoEn,
    },
  };
}
