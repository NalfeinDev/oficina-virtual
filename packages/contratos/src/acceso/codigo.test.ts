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

it.each(['ABCD-1234-WXYZ', ' abcd 1234 wxyz ', 'abcd1234wxyz'])(
  'un código de recuperación vale escrito así: "%s"',
  (codigo) => {
    expect(esquemaCodigo.parse({ codigo, confiar: false }).codigo).toBe('ABCD1234WXYZ');
  },
);

it('las letras que no existen en los códigos se leen como el número al que se parecen', () => {
  expect(esquemaCodigo.parse({ codigo: 'OiLo-AAAA-BBBB', confiar: false }).codigo).toBe(
    '0110AAAABBBB',
  );
});

it.each(['ABCD-1234-WXY', 'ABCD-1234-WXYZ-0', 'ABCD-1234-WXYU', '1'.repeat(41)])(
  'rechaza el código de recuperación "%s"',
  (codigo) => {
    expect(esquemaCodigo.safeParse({ codigo, confiar: false }).success).toBe(false);
  },
);
