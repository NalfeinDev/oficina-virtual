import { expect, it } from 'vitest';

import { LADO_DEL_SUELO } from '../configuracion/medidas';
import { calcularZoomCompleto, ELEVACION } from './encaje';

const ANCHO_DEL_ROMBO = LADO_DEL_SUELO * Math.SQRT2;
const ALTO_DEL_ROMBO = ANCHO_DEL_ROMBO * Math.sin(ELEVACION);

it.each([
  ['16:9', 1920, 1080],
  ['16:10', 1440, 900],
  ['estrecha', 700, 900],
  ['muy apaisada', 1800, 500],
])('la oficina entera cabe en una ventana %s', (_nombre, width, height) => {
  const zoom = calcularZoomCompleto({ width, height });

  expect(ANCHO_DEL_ROMBO * zoom).toBeLessThan(width);
  expect(ALTO_DEL_ROMBO * zoom).toBeLessThan(height);
});

it.each([
  ['16:9', 1920, 1080],
  ['16:10', 1440, 900],
])('en %s aprovecha al menos el 85 %% del ancho', (_nombre, width, height) => {
  expect(ANCHO_DEL_ROMBO * calcularZoomCompleto({ width, height })).toBeGreaterThan(width * 0.85);
});
