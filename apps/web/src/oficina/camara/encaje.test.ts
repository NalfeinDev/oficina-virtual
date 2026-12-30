import { expect, it } from 'vitest';

import { FONDO_DEL_SUELO, FRENTE_DEL_SUELO } from '../configuracion/medidas';
import { calcularZoomCompleto } from './encaje';

const ANCHO_DE_LA_OFICINA = (FRENTE_DEL_SUELO - FONDO_DEL_SUELO) * Math.SQRT2;

it.each([
  ['16:9', 1920, 1080],
  ['16:10', 1440, 900],
])('en %s la oficina ocupa casi todo el ancho', (_nombre, width, height) => {
  const ancho = ANCHO_DE_LA_OFICINA * calcularZoomCompleto({ width, height });

  expect(ancho).toBeLessThan(width);
  expect(ancho).toBeGreaterThan(width * 0.85);
});
