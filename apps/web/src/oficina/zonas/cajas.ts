import { ALTO_DE_PERSONAJE, GROSOR_DE_PARED, LADO_DE_ZONA } from '../configuracion/medidas';
import { CATALOGO } from '../muebles/catalogo';
import type { Lugar, Pared, Pieza } from './composiciones';

const ANCHO_DE_PERSONAJE = 0.7;

/** Una caja apoyada en la plataforma. El centro es el de su base. */
export interface Caja {
  centro: readonly [x: number, y: number, z: number];
  medidas: readonly [ancho: number, alto: number, fondo: number];
}

export function calcularCajaDePieza({ tipo, x, z, girada, altura = 0 }: Pieza): Caja {
  const [ancho, alto, fondo] = CATALOGO[tipo].medidas;
  return { centro: [x, altura, z], medidas: girada ? [fondo, alto, ancho] : [ancho, alto, fondo] };
}

export function calcularCajaDePersonaje({ x, z }: Lugar): Caja {
  return {
    centro: [x, 0, z],
    medidas: [ANCHO_DE_PERSONAJE, ALTO_DE_PERSONAJE, ANCHO_DE_PERSONAJE],
  };
}

export function calcularCajaDePared({ lado, alto }: Pared): Caja {
  const alBorde = -(LADO_DE_ZONA - GROSOR_DE_PARED) / 2;
  return lado === 'fondo-izquierdo'
    ? { centro: [alBorde, 0, 0], medidas: [GROSOR_DE_PARED, alto, LADO_DE_ZONA] }
    : { centro: [0, 0, alBorde], medidas: [LADO_DE_ZONA, alto, GROSOR_DE_PARED] };
}
