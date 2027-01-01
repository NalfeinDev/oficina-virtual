import type { Recuento } from './contar-intentos.js';

const PETICIONES_POR_HORA = {
  recuperacion_ip: 10,
  recuperacion_cuenta_origen: 3,
  recuperacion_cuenta: 6,
  recuperacion_conocido: 3,
} as const;

export type TipoDeCupo = keyof typeof PETICIONES_POR_HORA;

const MS_POR_HORA = 60 * 60 * 1000;

export function sumarPeticion(tipo: TipoDeCupo, anterior: Recuento, ahora: Date): Recuento {
  const finDeLaHora = new Date(anterior.actualizadoEn.getTime() + MS_POR_HORA);
  if (ahora >= finDeLaHora) return { fallos: 1, siguienteIntentoEn: null, actualizadoEn: ahora };

  const fallos = anterior.fallos + 1;
  return {
    fallos,
    siguienteIntentoEn: fallos >= PETICIONES_POR_HORA[tipo] ? finDeLaHora : null,
    actualizadoEn: anterior.actualizadoEn,
  };
}
