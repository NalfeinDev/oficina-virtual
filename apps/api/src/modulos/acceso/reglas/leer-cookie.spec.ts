import { expect, it } from 'vitest';

import { leerCookie } from './leer-cookie.js';

it.each([
  ['sin cookies', undefined, undefined],
  ['vacía', '', undefined],
  ['sola', '__Host-sesion=abc', 'abc'],
  ['entre otras', 'a=1; __Host-sesion=abc; b=2', 'abc'],
  ['con un igual dentro', '__Host-sesion=abc=', 'abc='],
  ['sin valor', '__Host-sesion=', ''],
  ['otra que termina igual', 'x__Host-sesion=abc', undefined],
  ['otra que empieza igual', '__Host-sesion2=abc', undefined],
])('%s', (_caso, cabecera, valor) => {
  expect(leerCookie(cabecera, '__Host-sesion')).toBe(valor);
});
