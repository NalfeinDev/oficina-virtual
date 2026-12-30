import { DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';
import { describe, expect, it } from 'vitest';

import {
  ALTO_DE_PLATAFORMA,
  ELEVACION_DE_LA_CAMARA,
  FONDO_DEL_SUELO,
  FRENTE_DEL_SUELO,
  LADO_DE_ZONA,
} from './medidas';
import { calcularCentroDeZona } from './plano';

const ANCHO_DE_PASILLO = 2;
const centros = DEPARTAMENTOS.map((departamento) => ({
  departamento,
  ...calcularCentroDeZona(departamento),
}));

describe('plano de la oficina', () => {
  it('coordinación está en el centro', () => {
    expect(calcularCentroDeZona('coordinacion')).toEqual({ x: 0, z: 0 });
  });

  it('entre dos zonas cualesquiera queda al menos un pasillo de 2 m', () => {
    for (const [indice, una] of centros.entries()) {
      for (const otra of centros.slice(indice + 1)) {
        const separacion = Math.max(Math.abs(una.x - otra.x), Math.abs(una.z - otra.z));
        expect(separacion - LADO_DE_ZONA).toBeGreaterThanOrEqual(ANCHO_DE_PASILLO);
      }
    }
  });

  it('la madera asoma 1 m por delante, y por detrás 1 m más lo que tapan las plataformas', () => {
    const borde = Math.max(...centros.map(({ x }) => x)) + LADO_DE_ZONA / 2;
    const tapado = ALTO_DE_PLATAFORMA / Math.tan(ELEVACION_DE_LA_CAMARA) / Math.SQRT2;

    expect(FRENTE_DEL_SUELO - borde).toBeCloseTo(1);
    expect(-FONDO_DEL_SUELO - borde).toBeCloseTo(1 + tapado);
  });
});
