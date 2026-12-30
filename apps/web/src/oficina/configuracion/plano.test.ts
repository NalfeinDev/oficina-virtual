import { DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';
import { describe, expect, it } from 'vitest';

import { LADO_DE_ZONA, LADO_DEL_SUELO } from './medidas';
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

  it('todas las zonas caben en el suelo', () => {
    for (const { x, z } of centros) {
      const extremo = Math.max(Math.abs(x), Math.abs(z)) + LADO_DE_ZONA / 2;
      expect(extremo).toBeLessThan(LADO_DEL_SUELO / 2);
    }
  });
});
