import { esquemaDepartamento } from '@oficina/contratos/departamentos/departamento';
import { describe, expect, it } from 'vitest';

import { listarCruces, medirExtremos } from '../../pruebas/geometria-de-cajas';
import {
  ANCHO_DE_PASILLO,
  ANCHO_DE_ZONA_COMUN,
  DEL_CENTRO_AL_BORDE_DE_LOS_DEPARTAMENTOS,
  FONDO_DE_ZONA_COMUN,
} from '../configuracion/medidas';
import { calcularCajaDePieza } from '../zonas/cajas';
import { ZONAS_COMUNES } from './zonas-comunes';

const [cafeteria, juegos] = ZONAS_COMUNES;

it('primero la cafetería y después la sala de juegos, con un pasillo de 2 m', () => {
  expect(ZONAS_COMUNES.map(({ id }) => id)).toEqual(['cafeteria', 'juegos']);
  const distancia = (juegos?.centro.x ?? NaN) - (cafeteria?.centro.x ?? NaN);

  expect(ANCHO_DE_PASILLO).toBe(2);
  expect(distancia - ANCHO_DE_ZONA_COMUN).toBeCloseTo(ANCHO_DE_PASILLO);
});

describe.each(ZONAS_COMUNES)('$nombre', ({ id, centro, piezas }) => {
  const cajas = piezas.map(calcularCajaDePieza);

  it('no es un departamento', () => {
    expect(esquemaDepartamento.safeParse(id).success).toBe(false);
  });

  it('está al fondo, a un pasillo de los departamentos y sin salirse de su ancho', () => {
    const bordeDelantero = centro.z + FONDO_DE_ZONA_COMUN / 2;
    const bordeLateral = Math.abs(centro.x) + ANCHO_DE_ZONA_COMUN / 2;

    expect(-DEL_CENTRO_AL_BORDE_DE_LOS_DEPARTAMENTOS - bordeDelantero).toBeCloseTo(
      ANCHO_DE_PASILLO,
    );
    expect(bordeLateral).toBeCloseTo(DEL_CENTRO_AL_BORDE_DE_LOS_DEPARTAMENTOS);
  });

  it('sus muebles caben y no se atraviesan', () => {
    for (const { x, z } of cajas.map(medirExtremos)) {
      expect(Math.max(-x[0], x[1])).toBeLessThanOrEqual(ANCHO_DE_ZONA_COMUN / 2);
      expect(Math.max(-z[0], z[1])).toBeLessThanOrEqual(FONDO_DE_ZONA_COMUN / 2);
    }
    expect(listarCruces(cajas)).toEqual([]);
  });
});
