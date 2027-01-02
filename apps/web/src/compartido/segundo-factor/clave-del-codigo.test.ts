import { expect, it } from 'vitest';

import { prepararEnlaceDeApple, separarEnGrupos } from './clave-del-codigo';

it('para Apple solo cambia el principio del enlace', () => {
  expect(prepararEnlaceDeApple('otpauth://totp/oficina:a?secret=otpauth:B')).toBe(
    'apple-otpauth://totp/oficina:a?secret=otpauth:B',
  );
});

it.each([
  ['ABCDEFGH', 'ABCD EFGH'],
  ['ABCDE', 'ABCD E'],
  ['ABCD', 'ABCD'],
  ['', ''],
])('la clave «%s» se lee «%s»', (clave, separada) => {
  expect(separarEnGrupos(clave)).toBe(separada);
});
