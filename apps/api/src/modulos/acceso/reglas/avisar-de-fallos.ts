import { MS_PARA_OLVIDAR, type Recuento } from './contar-intentos.js';

const FALLOS_PARA_AVISAR = 5;
const MS_ENTRE_AVISOS = 24 * 60 * 60 * 1000;

interface FalloContado {
  aviso: 'varios_fallos' | 'siguen_los_fallos' | undefined;
  cuantosFallos: number;
  recuento: Recuento;
}

export function contarFalloAlEntrar(anterior: Recuento, ahora: Date): FalloContado {
  const haPasadoUnDia = ahora.getTime() - anterior.actualizadoEn.getTime() >= MS_PARA_OLVIDAR;
  const estaOlvidado = haPasadoUnDia && anterior.fallos < FALLOS_PARA_AVISAR;
  const sinAvisarHasta = estaOlvidado ? null : anterior.siguienteIntentoEn;
  const cuantosFallos = estaOlvidado ? 1 : anterior.fallos + 1;
  const tocaAvisar = sinAvisarHasta ? ahora >= sinAvisarHasta : cuantosFallos >= FALLOS_PARA_AVISAR;

  if (!tocaAvisar) {
    return {
      aviso: undefined,
      cuantosFallos,
      recuento: { fallos: cuantosFallos, siguienteIntentoEn: sinAvisarHasta, actualizadoEn: ahora },
    };
  }
  const siguienteIntentoEn = new Date(ahora.getTime() + MS_ENTRE_AVISOS);
  return {
    aviso: sinAvisarHasta ? 'siguen_los_fallos' : 'varios_fallos',
    cuantosFallos,
    recuento: { fallos: 0, siguienteIntentoEn, actualizadoEn: ahora },
  };
}

export function resumirLosPendientes(anterior: Recuento, ahora: Date): Recuento | undefined {
  const { fallos, siguienteIntentoEn: sinAvisarHasta } = anterior;
  if (!sinAvisarHasta || ahora < sinAvisarHasta || fallos < FALLOS_PARA_AVISAR) return undefined;
  const siguienteIntentoEn = new Date(ahora.getTime() + MS_ENTRE_AVISOS);
  return { fallos: 0, siguienteIntentoEn, actualizadoEn: ahora };
}
