import { describe, expect, it } from 'vitest';

import { avanzarMuelle, crearMuelle, estaParado } from './muelle';

const SUAVIDAD = 0.18;

function lanzarHacia(destino: number) {
  return { ...crearMuelle(0), destino };
}

describe('muelle', () => {
  it.each([5, 30, 72])('medio segundo da lo mismo repartido en %i fotogramas', (fotogramas) => {
    const deUnaVez = lanzarHacia(100);
    const repartido = lanzarHacia(100);

    avanzarMuelle(deUnaVez, 0.5, SUAVIDAD);
    for (let i = 0; i < fotogramas; i++) avanzarMuelle(repartido, 0.5 / fotogramas, SUAVIDAD);

    expect(repartido.valor).toBeCloseTo(deUnaVez.valor, 6);
    expect(repartido.velocidad).toBeCloseTo(deUnaVez.velocidad, 6);
  });

  it('se acerca siempre, sin pasarse ni rebotar, y acaba parado', () => {
    const muelle = lanzarHacia(100);
    let anterior = 0;
    for (let i = 0; i < 200; i++) {
      avanzarMuelle(muelle, 1 / 60, SUAVIDAD);
      expect(muelle.valor).toBeGreaterThanOrEqual(anterior);
      expect(muelle.valor).toBeLessThanOrEqual(100);
      anterior = muelle.valor;
    }

    expect(estaParado(muelle, 1e-4)).toBe(true);
  });

  it('cambiar el destino a mitad de camino no cambia la velocidad de golpe', () => {
    const muelle = lanzarHacia(100);
    avanzarMuelle(muelle, 0.1, SUAVIDAD);
    const antes = muelle.velocidad;

    muelle.destino = 200;
    avanzarMuelle(muelle, 0.0001, SUAVIDAD);

    expect(muelle.velocidad / antes).toBeCloseTo(1, 1);
  });
});
