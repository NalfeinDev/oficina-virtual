import { expect, it } from 'vitest';

import { crearGeometriaDeLosa } from './losa';

it('mide lo pedido y su cara de arriba queda a ras de cero', () => {
  const geometria = crearGeometriaDeLosa({ ancho: 7, fondo: 5, alto: 0.35 });
  geometria.computeBoundingBox();

  expect(geometria.boundingBox?.min.toArray()).toEqual([
    expect.closeTo(-3.5),
    expect.closeTo(-0.35),
    expect.closeTo(-2.5),
  ]);
  expect(geometria.boundingBox?.max.toArray()).toEqual([
    expect.closeTo(3.5),
    expect.closeTo(0),
    expect.closeTo(2.5),
  ]);
});
