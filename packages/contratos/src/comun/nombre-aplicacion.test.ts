import { expect, it } from 'vitest';

import { NOMBRE_APLICACION } from './nombre-aplicacion.js';

it('no está vacío ni lleva caracteres que rompan el HTML del título', () => {
  expect(NOMBRE_APLICACION).toMatch(/^[^\s<>&"]+( [^\s<>&"]+)*$/);
});
