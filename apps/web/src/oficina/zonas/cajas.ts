import { ALTO_DE_PERSONAJE, GROSOR_DE_PARED, LADO_DE_ZONA } from '../configuracion/medidas';
import { CATALOGO } from '../muebles/catalogo';
import type { LugarEnLaZona, Pared, Pieza } from './composiciones';

const ANCHO_DE_PERSONAJE = 0.7;

export interface Caja {
  centroDeLaBase: readonly [x: number, y: number, z: number];
  medidas: readonly [ancho: number, alto: number, fondo: number];
}

export function calcularCajaDePieza({ tipo, x, z, girada, alturaDeApoyo = 0 }: Pieza): Caja {
  const [ancho, alto, fondo] = CATALOGO[tipo].medidas;
  return {
    centroDeLaBase: [x, alturaDeApoyo, z],
    medidas: girada ? [fondo, alto, ancho] : [ancho, alto, fondo],
  };
}

export function calcularCajaDePersonaje({ x, z }: LugarEnLaZona): Caja {
  return {
    centroDeLaBase: [x, 0, z],
    medidas: [ANCHO_DE_PERSONAJE, ALTO_DE_PERSONAJE, ANCHO_DE_PERSONAJE],
  };
}

export function calcularCajaDePared({ lado, alto }: Pared): Caja {
  const alBorde = -(LADO_DE_ZONA - GROSOR_DE_PARED) / 2;
  return lado === 'fondo-izquierdo'
    ? { centroDeLaBase: [alBorde, 0, 0], medidas: [GROSOR_DE_PARED, alto, LADO_DE_ZONA] }
    : { centroDeLaBase: [0, 0, alBorde], medidas: [LADO_DE_ZONA, alto, GROSOR_DE_PARED] };
}
