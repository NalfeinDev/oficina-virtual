import { DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';
import { describe, expect, it } from 'vitest';

import { ALTO_MAXIMO, LADO_DE_ZONA } from '../configuracion/medidas';
import {
  type Caja,
  calcularCajaDePared,
  calcularCajaDePersonaje,
  calcularCajaDePieza,
} from './cajas';
import { COMPOSICIONES } from './composiciones';

const BORDE = LADO_DE_ZONA / 2;
/** Desde aquí hacia la cámara no va ningún mueble: es el sitio del rótulo. */
const INICIO_DE_LA_PARTE_DELANTERA = 0.5;

/** Los extremos en cada eje: [mínimo, máximo]. */
function medirExtremos({ centro: [x, y, z], medidas: [ancho, alto, fondo] }: Caja) {
  return {
    x: [x - ancho / 2, x + ancho / 2],
    y: [y, y + alto],
    z: [z - fondo / 2, z + fondo / 2],
  } as const;
}

function seCruzan(una: Caja, otra: Caja): boolean {
  const [a, b] = [medirExtremos(una), medirExtremos(otra)];
  return (['x', 'y', 'z'] as const).every((eje) => a[eje][0] < b[eje][1] && b[eje][0] < a[eje][1]);
}

describe.each(DEPARTAMENTOS)('composición de %s', (departamento) => {
  const { piezas, personaje, paredes } = COMPOSICIONES[departamento];
  const muebles = piezas.map(calcularCajaDePieza);
  const cajas = [
    ...muebles,
    calcularCajaDePersonaje(personaje),
    ...paredes.map(calcularCajaDePared),
  ];

  it('tiene 5 o 6 piezas', () => {
    expect([5, 6]).toContain(piezas.length);
  });

  it('nada se sale de la zona ni pasa de la altura máxima', () => {
    for (const { x, y, z } of cajas.map(medirExtremos)) {
      expect(Math.min(x[0], z[0])).toBeGreaterThanOrEqual(-BORDE);
      expect(Math.max(x[1], z[1])).toBeLessThanOrEqual(BORDE);
      expect(y[1]).toBeLessThanOrEqual(ALTO_MAXIMO);
    }
  });

  it('la parte delantera queda despejada', () => {
    for (const { x, z } of cajas.map(medirExtremos)) {
      expect(Math.min(x[1], z[1])).toBeLessThanOrEqual(INICIO_DE_LA_PARTE_DELANTERA);
    }
  });

  it('ningún mueble atraviesa otro, ni una pared ni al personaje', () => {
    for (const [indice, mueble] of muebles.entries()) {
      for (const otra of cajas.slice(indice + 1)) expect(seCruzan(mueble, otra)).toBe(false);
    }
  });
});
