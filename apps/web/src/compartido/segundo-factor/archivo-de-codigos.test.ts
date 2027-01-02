import { expect, it } from 'vitest';

import { redactarArchivo } from './archivo-de-codigos';

it('lleva un código por línea y dice para qué sirven', () => {
  const lineas = redactarArchivo(['AAAA-BBBB-CCCC', 'DDDD-EEEE-FFFF']).split('\n');

  expect(lineas[1]).toMatch(/una sola vez/);
  expect(lineas.slice(3, 5)).toEqual(['AAAA-BBBB-CCCC', 'DDDD-EEEE-FFFF']);
});
