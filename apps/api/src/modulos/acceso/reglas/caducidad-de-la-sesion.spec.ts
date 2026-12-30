import { expect, it } from 'vitest';

import { estaCaducada, tocaApuntarElUso } from './caducidad-de-la-sesion.js';

const AHORA = new Date('2026-03-29T01:00:00Z');
const MINUTO = 60_000;
const DIA = 24 * 60 * MINUTO;

const desplazar = (ms: number) => new Date(AHORA.getTime() + ms);

it.each([
  ['usada ahora mismo', 0, DIA, false],
  ['justo antes de los 7 días sin uso', -7 * DIA + 1, DIA, false],
  ['a los 7 días sin uso', -7 * DIA, DIA, true],
  ['justo antes de su fecha final', 0, 1, false],
  ['en su fecha final, aunque se use', 0, 0, true],
  ['después de su fecha final', 0, -1, true],
])('caducidad: %s', (_caso, uso, final, caducada) => {
  const sesion = { ultimoUsoEn: desplazar(uso), caducaEn: desplazar(final) };

  expect(estaCaducada(sesion, AHORA)).toBe(caducada);
});

it.each([
  [-5 * MINUTO + 1, false],
  [-5 * MINUTO, true],
])('el uso se apunta cada 5 minutos: %i ms', (uso, toca) => {
  const sesion = { ultimoUsoEn: desplazar(uso), caducaEn: desplazar(DIA) };

  expect(tocaApuntarElUso(sesion, AHORA)).toBe(toca);
});
