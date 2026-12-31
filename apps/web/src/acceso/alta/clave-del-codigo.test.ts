import { expect, it } from 'vitest';

import { prepararEnlaceDeApple, quitarSeparadores, separarEnGrupos } from './clave-del-codigo';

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

it.each(['123456', '123 456', ' 123-456 '])('«%s» son las mismas 6 cifras', (codigo) => {
  expect(quitarSeparadores(codigo)).toBe('123456');
});
