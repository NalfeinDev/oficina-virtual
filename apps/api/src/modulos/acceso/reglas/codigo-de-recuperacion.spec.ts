import { expect, it } from 'vitest';

import {
  crearCodigoDeRecuperacion,
  presentarCodigoDeRecuperacion,
} from './codigo-de-recuperacion.js';

it('tiene 12 caracteres, sin letras que se confundan con números', () => {
  const codigos = Array.from({ length: 200 }, crearCodigoDeRecuperacion);

  for (const codigo of codigos) expect(codigo).toMatch(/^[0-9A-HJKMNP-TV-Z]{12}$/);
  expect(new Set(codigos).size).toBe(200);
});

it('se enseña en grupos de cuatro', () => {
  expect(presentarCodigoDeRecuperacion('ABCD1234WXYZ')).toBe('ABCD-1234-WXYZ');
});
