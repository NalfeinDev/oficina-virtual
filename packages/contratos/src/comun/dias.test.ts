import { describe, expect, it } from 'vitest';

import {
  buscarUltimoDia,
  contarDiasEntre,
  juntarDia,
  leerDiaDeLaSemana,
  leerMomento,
  listarMes,
  listarSemana,
  sumarDias,
  sumarMeses,
} from './dias.js';

describe('leerMomento', () => {
  it.each([
    ['2026-12-31T22:59:00Z', { dia: '2026-12-31', hora: '23:59' }],
    ['2026-12-31T23:00:00Z', { dia: '2027-01-01', hora: '00:00' }],
    ['2027-03-28T01:00:00Z', { dia: '2027-03-28', hora: '03:00' }],
  ])('%s, en Madrid', (instante, momento) => {
    expect(leerMomento(new Date(instante))).toEqual(momento);
  });
});

it('sumar días pasa de mes, de año y por el cambio de hora', () => {
  expect(sumarDias('2026-12-31', 1)).toBe('2027-01-01');
  expect(sumarDias('2027-03-01', -1)).toBe('2027-02-28');
  expect(sumarDias('2027-03-27', 2)).toBe('2027-03-29');
  expect(contarDiasEntre('2027-03-27', '2027-03-29')).toBe(2);
});

it('sumar meses se queda en el último día si el mes es más corto', () => {
  expect(sumarMeses('2027-01-31', 1)).toBe('2027-02-28');
  expect(sumarMeses('2027-01-31', 2)).toBe('2027-03-31');
  expect(sumarMeses('2026-12-15', 1)).toBe('2027-01-15');
});

it.each([
  [2027, 2, 29],
  [2027, 13, 1],
  [2027, 0, 1],
  [2027, 4, 31],
  [2027, 4, 0],
])('%i-%i-%i no existe', (anio, mes, numero) => {
  expect(juntarDia(anio, mes, numero)).toBeUndefined();
});

it('el 29 de febrero existe en bisiesto', () => {
  expect(juntarDia(2028, 2, 29)).toBe('2028-02-29');
});

it('la semana empieza en lunes y acaba en domingo', () => {
  const semana = listarSemana('2027-01-02');

  expect(semana[0]).toBe('2026-12-28');
  expect(semana[6]).toBe('2027-01-03');
  expect(semana.map(leerDiaDeLaSemana)).toEqual([0, 1, 2, 3, 4, 5, 6]);
  expect(listarSemana('2027-01-03')).toEqual(semana);
});

it.each([
  ['2027-02-10', '2027-02-01', '2027-02-28', 28],
  ['2027-01-02', '2026-12-28', '2027-01-31', 35],
  ['2028-02-29', '2028-01-31', '2028-03-05', 35],
  ['2027-05-01', '2027-04-26', '2027-06-06', 42],
])('el mes del %s se ve por semanas enteras', (dia, primero, ultimo, cuantos) => {
  const dias = listarMes(dia);
  expect([dias[0], buscarUltimoDia(dias), dias.length]).toEqual([primero, ultimo, cuantos]);
});
