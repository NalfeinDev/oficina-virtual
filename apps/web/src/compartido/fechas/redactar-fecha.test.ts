import { expect, it } from 'vitest';

import { redactarFinal, redactarMomentoPasado } from './redactar-fecha';

const AHORA = new Date('2027-01-01T18:00:00Z');

it.each([
  ['2027-01-01T17:20:00Z', 'hoy a las 18:20'],
  ['2027-01-01T00:05:00Z', 'hoy a la 1:05'],
  ['2026-12-31T23:00:00Z', 'hoy a las 0:00'],
  ['2026-12-31T22:59:00Z', 'ayer a las 23:59'],
  ['2026-12-30T12:00:00Z', 'hace 2 días'],
  ['2026-12-26T12:00:00Z', 'hace 6 días'],
  ['2026-12-25T12:00:00Z', 'el 25 de diciembre de 2026'],
])('%s se cuenta como «%s»', (momento, texto) => {
  expect(redactarMomentoPasado(momento, AHORA)).toBe(texto);
});

it('dentro del mismo año no lo repite', () => {
  const ahora = new Date('2027-03-20T12:00:00Z');

  expect(redactarMomentoPasado('2027-03-01T12:00:00Z', ahora)).toBe('el 1 de marzo');
});

it('si el reloj del navegador va atrasado, sigue siendo hoy', () => {
  expect(redactarMomentoPasado('2027-01-02T12:00:00Z', AHORA)).toBe('hoy a las 13:00');
});

it('el día del cambio de hora, ayer sigue siendo ayer', () => {
  const ahora = new Date('2027-03-28T22:30:00Z');

  expect(redactarMomentoPasado('2027-03-28T21:30:00Z', ahora)).toBe('ayer a las 23:30');
});

it.each([
  ['2027-01-01T20:00:00Z', 'hasta hoy a las 21:00'],
  ['2027-01-02T20:00:00Z', 'hasta mañana a las 21:00'],
  ['2027-01-31T20:00:00Z', 'hasta el 31 de enero'],
])('%s, como final, se cuenta como «%s»', (momento, texto) => {
  expect(redactarFinal(momento, AHORA)).toBe(texto);
});
