import { describe, expect, it } from 'vitest';

import { CENTRO_DEL_SUELO, SUELO } from '../configuracion/medidas';
import { limitarALaOficina } from './limites';

describe.each(['x', 'z'] as const)('límites del desplazamiento en %s', (eje) => {
  it.each([500, -500])('con la oficina completa, %i se queda en el centro', (lejos) => {
    expect(limitarALaOficina(eje, lejos, 30, 30)).toBe(CENTRO_DEL_SUELO[eje]);
    expect(limitarALaOficina(eje, lejos, 20, 30)).toBe(CENTRO_DEL_SUELO[eje]);
  });

  it('más cerca deja moverse, pero sin salir del suelo', () => {
    const [hastaDelante, hastaElFondo] = [500, -500].map((lejos) =>
      limitarALaOficina(eje, lejos, 150, 30),
    );

    expect(hastaDelante).toBeGreaterThan(CENTRO_DEL_SUELO[eje]);
    expect(hastaDelante).toBeLessThan(SUELO.frente[eje]);
    expect(hastaElFondo).toBeLessThan(CENTRO_DEL_SUELO[eje]);
    expect(hastaElFondo).toBeGreaterThan(SUELO.fondo[eje]);
  });

  it('dentro de los límites no toca nada', () => {
    expect(limitarALaOficina(eje, -4, 150, 30)).toBe(-4);
  });
});
