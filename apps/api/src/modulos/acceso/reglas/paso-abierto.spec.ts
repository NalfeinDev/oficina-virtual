import { expect, it } from 'vitest';

import { sigueAbierto } from './paso-abierto.js';

const AHORA = new Date('2026-12-01T10:00:00Z');
const PASO = {
  tipo: 'codigo',
  contrasenaHash: null,
  fallos: 0,
  caducaEn: new Date(AHORA.getTime() + 1),
} as const;

it.each([
  ['el código, con 4 fallos', { fallos: 4 }, true],
  ['el código, con 5', { fallos: 5 }, false],
  ['la contraseña del alta, con 9', { tipo: 'alta', fallos: 9 }, true],
  ['la contraseña del alta, con 10', { tipo: 'alta', fallos: 10 }, false],
  ['el código del alta, con 5', { tipo: 'alta', contrasenaHash: 'hash', fallos: 5 }, false],
  ['al cumplirse su tiempo', { caducaEn: AHORA }, false],
] as const)('%s', (_caso, cambios, abierto) => {
  expect(sigueAbierto({ ...PASO, ...cambios }, AHORA)).toBe(abierto);
});
