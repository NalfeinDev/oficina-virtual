import type { Recuento } from './contar-intentos.js';

const PETICIONES_POR_HORA = {
  recuperacion_ip: 10,
  recuperacion_cuenta_origen: 3,
  recuperacion_conocido: 3,
} as const;

type CupoPorHora = keyof typeof PETICIONES_POR_HORA;
export type TipoDeCupo = CupoPorHora | 'recuperacion_cuenta';

const MS_POR_HORA = 60 * 60 * 1000;
const SEGUIDAS_POR_CUENTA = 5;
const MS_ENTRE_LAS_DE_UNA_CUENTA = 10 * 60 * 1000;

export function sumarPeticion(tipo: TipoDeCupo, anterior: Recuento, ahora: Date): Recuento {
  if (tipo === 'recuperacion_cuenta') return espaciar(anterior, ahora);
  const finDeLaHora = new Date(anterior.actualizadoEn.getTime() + MS_POR_HORA);
  if (ahora >= finDeLaHora) return { fallos: 1, siguienteIntentoEn: null, actualizadoEn: ahora };

  const fallos = anterior.fallos + 1;
  return {
    fallos,
    siguienteIntentoEn: fallos >= PETICIONES_POR_HORA[tipo] ? finDeLaHora : null,
    actualizadoEn: anterior.actualizadoEn,
  };
}

function espaciar(anterior: Recuento, ahora: Date): Recuento {
  const estaOlvidado = ahora.getTime() - anterior.actualizadoEn.getTime() >= MS_POR_HORA;
  const fallos = estaOlvidado ? 1 : anterior.fallos + 1;
  const siguiente = new Date(ahora.getTime() + MS_ENTRE_LAS_DE_UNA_CUENTA);
  return {
    fallos,
    siguienteIntentoEn: fallos >= SEGUIDAS_POR_CUENTA ? siguiente : null,
    actualizadoEn: ahora,
  };
}
