import { describe, expect, it } from 'vitest';

import { CENTRO_DEL_SUELO, SUELO } from '../configuracion/medidas';
import { ALTURA_DE_LA_MIRADA } from './encaje';
import { bajarAlSuelo, GIRO_DE_FRENTE, limitarALaOficina } from './limites';

const LEJOS = { x: 500, y: ALTURA_DE_LA_MIRADA, z: -500 };

describe('límites del desplazamiento', () => {
  it('con la oficina completa, la vista se queda en el centro', () => {
    expect(limitarALaOficina(LEJOS, 30, 30)).toMatchObject(CENTRO_DEL_SUELO);
  });

  it('más cerca deja moverse, pero sin salir del suelo', () => {
    const { x, z } = limitarALaOficina(LEJOS, 150, 30);

    expect(x).toBeGreaterThan(CENTRO_DEL_SUELO.x);
    expect(x).toBeLessThan(SUELO.frente.x);
    expect(z).toBeLessThan(CENTRO_DEL_SUELO.z);
    expect(z).toBeGreaterThan(SUELO.fondo.z);
  });

  it('dentro de los límites no toca nada', () => {
    const punto = { x: 1, y: ALTURA_DE_LA_MIRADA, z: -4 };

    expect(limitarALaOficina(punto, 150, 30)).toEqual(punto);
  });

  it('por debajo de la vista completa tampoco se mueve del centro', () => {
    expect(limitarALaOficina(LEJOS, 20, 30)).toMatchObject(CENTRO_DEL_SUELO);
  });
});

it('bajar al suelo sigue la dirección en la que mira la cámara', () => {
  const punto = bajarAlSuelo({ x: 0, y: ALTURA_DE_LA_MIRADA + 1, z: 0 }, GIRO_DE_FRENTE);

  expect(punto.y).toBe(ALTURA_DE_LA_MIRADA);
  expect(punto.x).toBeCloseTo(-Math.sqrt(3 / 2));
  expect(punto.z).toBeCloseTo(-Math.sqrt(3 / 2));
});
