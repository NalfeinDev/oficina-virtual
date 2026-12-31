import { expect, it } from 'vitest';

import { elegirSaludo, SALUDOS } from './saludos';

it('todos los saludos pueden salir, del primero al último', () => {
  const mitadDeCadaParte = SALUDOS.map((_, posicion) => (posicion + 0.5) / SALUDOS.length);

  expect(mitadDeCadaParte.map(elegirSaludo)).toEqual(SALUDOS);
});

it.each([
  [0, SALUDOS[0]],
  [0.999_999, SALUDOS.at(-1)],
  [1, SALUDOS[0]],
])('con %d siempre hay un saludo', (azar, saludo) => {
  expect(elegirSaludo(azar)).toEqual(saludo);
});
