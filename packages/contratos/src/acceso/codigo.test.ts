import { expect, it } from 'vitest';

import { esquemaCodigo } from './codigo.js';

it('admite 6 cifras, también con ceros delante', () => {
  const datos = { codigo: '012345', confiar: false };

  expect(esquemaCodigo.parse(datos)).toEqual(datos);
});

it.each(['', '12345', '1234567', 'abcdef', '12 456', '-12345', '١٢٣٤٥٦'])(
  'rechaza el código "%s"',
  (codigo) => {
    expect(esquemaCodigo.safeParse({ codigo, confiar: false }).success).toBe(false);
  },
);

it('hay que decir si se confía en el dispositivo, y nada más', () => {
  expect(esquemaCodigo.safeParse({ codigo: '123456' }).success).toBe(false);
  expect(
    esquemaCodigo.safeParse({ codigo: '123456', confiar: true, usuariaId: 'otra' }).success,
  ).toBe(false);
});
