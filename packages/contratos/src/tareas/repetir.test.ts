import { describe, expect, it } from 'vitest';

import type { Pauta, Repeticion } from './repeticion.js';
import { calcularSiguiente, cambiarUnoDeSusDias, tocaEseDia } from './repetir.js';

const SABADO = '2027-01-02';

describe('cuándo vuelve a tocar', () => {
  it.each<[string, Repeticion, string, string, Pauta | undefined, string]>([
    ['cada día', 'dia', SABADO, SABADO, undefined, '2027-01-03'],
    ['cada semana', 'semana', SABADO, '2027-01-08', undefined, '2027-01-09'],
    ['lunes y jueves, el que toca antes', 'semana', SABADO, SABADO, { dias: [0, 3] }, '2027-01-04'],
    ['antes de empezar, el primero', 'semana', SABADO, '2026-12-01', { dias: [0] }, '2027-01-04'],
    ['el 31, en un mes corto', 'mes', '2027-01-31', '2027-02-01', undefined, '2027-02-28'],
    ['el 31, después del corto', 'mes', '2027-01-31', '2027-02-28', undefined, '2027-03-31'],
    ['el primer sábado', 'mes', SABADO, SABADO, { porSemana: true }, '2027-02-06'],
    [
      'el quinto sábado, el último',
      'mes',
      '2027-01-30',
      '2027-01-30',
      { porSemana: true },
      '2027-02-27',
    ],
    ['el 29 de febrero', 'anio', '2028-02-29', '2028-02-29', undefined, '2029-02-28'],
    ['el siguiente bisiesto', 'anio', '2028-02-29', '2032-01-01', undefined, '2032-02-29'],
  ])('%s', (_, repeticion, desde, despuesDe, pauta, toca) => {
    expect(calcularSiguiente(desde, repeticion, despuesDe, pauta)).toBe(toca);
  });
});

describe('al mover uno de sus días', () => {
  it('ese cambia y los demás se quedan, en orden y sin repetir', () => {
    expect(cambiarUnoDeSusDias({ dias: [0, 5] }, SABADO, '2027-01-06')).toEqual({ dias: [0, 2] });
    expect(cambiarUnoDeSusDias({ dias: [0, 5] }, SABADO, '2027-01-04')).toEqual({ dias: [0] });
  });

  it('sin días elegidos, no cambia nada', () => {
    const pauta = { hasta: '2027-03-01' };
    expect(cambiarUnoDeSusDias(pauta, SABADO, '2027-01-06')).toBe(pauta);
    expect(cambiarUnoDeSusDias(undefined, SABADO, '2027-01-06')).toBeUndefined();
  });
});

it.each<[string, Repeticion, Pauta | undefined, string, boolean]>([
  ['2027-01-31', 'mes', undefined, '2027-02-28', true],
  ['2027-01-31', 'mes', undefined, '2027-03-28', false],
  ['2028-02-29', 'anio', undefined, '2029-02-28', true],
  ['2028-02-29', 'anio', undefined, '2032-02-28', false],
  ['2028-02-29', 'anio', undefined, '2032-02-29', true],
  [SABADO, 'semana', { dias: [0, 5] }, '2027-01-04', true],
  [SABADO, 'semana', undefined, SABADO, true],
  [SABADO, 'dia', undefined, '2027-01-01', false],
  ['2027-03-27', 'dia', undefined, '2027-03-28', true],
])('desde el %s, cada %s (%o), el %s: %s', (dia, repeticion, pauta, buscado, toca) => {
  expect(tocaEseDia({ dia, repiteDesde: dia, repeticion, pauta }, buscado)).toBe(toca);
});
