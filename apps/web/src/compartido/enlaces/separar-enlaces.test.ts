import { expect, it } from 'vitest';

import { separarEnlaces } from './separar-enlaces';

const leerEnlaces = (texto: string) =>
  separarEnlaces(texto)
    .filter(({ esEnlace }) => esEnlace)
    .map((trozo) => trozo.texto);

it.each([
  [
    'Mira https://ejemplo.test/a?b=1, y luego http://ejemplo.test.',
    ['https://ejemplo.test/a?b=1', 'http://ejemplo.test'],
  ],
  ['HTTPS://EJEMPLO.TEST', ['HTTPS://EJEMPLO.TEST']],
  ['javascript:alert(1) data:text/html,hola ftp://ejemplo.test', []],
  ['https:// y https://[mal', []],
  ['sin nada', []],
])('en «%s», los enlaces son %o', (texto, enlaces) => {
  expect(leerEnlaces(texto)).toEqual(enlaces);
});

it('no pierde ni una letra', () => {
  const texto = 'Uno (https://ejemplo.test/x).\nDos';
  expect(
    separarEnlaces(texto)
      .map((trozo) => trozo.texto)
      .join(''),
  ).toBe(texto);
});
