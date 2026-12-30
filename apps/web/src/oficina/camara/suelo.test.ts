import { describe, expect, it } from 'vitest';

import { ELEVACION_DE_LA_CAMARA } from '../configuracion/medidas';
import { ALTURA_DE_LA_MIRADA } from './encaje';
import { GIRO_DE_FRENTE } from './limites';
import { calcularPosicionDeLaCamara, llevarAlSuelo } from './suelo';

describe('llevar al suelo', () => {
  it('de frente, la derecha de la pantalla es más x y menos z', () => {
    const { x, z } = llevarAlSuelo({ x: 1, y: 0 }, GIRO_DE_FRENTE);

    expect(x).toBeCloseTo(Math.SQRT1_2);
    expect(z).toBeCloseTo(-Math.SQRT1_2);
  });

  it('hacia abajo se recorre el doble, porque el suelo se ve a 30 grados', () => {
    const { x, z } = llevarAlSuelo({ x: 0, y: 1 }, GIRO_DE_FRENTE);

    expect(Math.hypot(x, z)).toBeCloseTo(2);
    expect(x).toBeCloseTo(z);
  });
});

it.each([0, GIRO_DE_FRENTE, 1])('con giro %d, la cámara mira a su punto desde arriba', (giro) => {
  const mirada = { x: 3, z: -5 };
  const { x, y, z } = calcularPosicionDeLaCamara(mirada, giro);
  const enPlanta = Math.hypot(x - mirada.x, z - mirada.z);

  expect(Math.atan2(x - mirada.x, z - mirada.z)).toBeCloseTo(giro);
  expect(Math.atan2(y - ALTURA_DE_LA_MIRADA, enPlanta)).toBeCloseTo(ELEVACION_DE_LA_CAMARA);
});
