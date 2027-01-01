import { expect, it } from 'vitest';

import { calcularEsperaPendiente, sumarFallo } from './contar-intentos.js';

const AHORA = new Date('2026-10-25T00:59:00Z');
const DIA = 24 * 60 * 60_000;

const recuento = (fallos: number, antiguedad = 0) => ({
  fallos,
  siguienteIntentoEn: null,
  actualizadoEn: new Date(AHORA.getTime() - antiguedad),
});

it.each([
  [1, 0],
  [4, 0],
  [5, 30],
  [6, 60],
  [7, 120],
  [8, 240],
  [9, 480],
  [10, 900],
  [500, 900],
])('por cuenta y origen, el fallo %i hace esperar %i segundos', (fallo, segundos) => {
  const siguiente = sumarFallo('cuenta_origen', recuento(fallo - 1), AHORA);

  expect(siguiente.fallos).toBe(fallo);
  expect(calcularEsperaPendiente(siguiente, AHORA)).toBe(segundos);
});

it.each([
  [49, 0],
  [50, 30],
  [51, 60],
  [5000, 60],
])(
  'en la cuenta, venga de donde venga, el fallo %i hace esperar %i segundos',
  (fallo, segundos) => {
    const siguiente = sumarFallo('cuenta', recuento(fallo - 1), AHORA);

    expect(calcularEsperaPendiente(siguiente, AHORA)).toBe(segundos);
  },
);

it.each([
  [19, 0],
  [20, 30],
  [25, 900],
])('por IP, el fallo %i hace esperar %i segundos', (fallo, segundos) => {
  const siguiente = sumarFallo('ip', recuento(fallo - 1), AHORA);

  expect(calcularEsperaPendiente(siguiente, AHORA)).toBe(segundos);
});

it('tras 24 horas sin fallos se empieza de cero, no antes', () => {
  expect(sumarFallo('cuenta', recuento(9, DIA - 1), AHORA).fallos).toBe(10);
  expect(sumarFallo('cuenta', recuento(9, DIA), AHORA).fallos).toBe(1);
});

it.each([
  [30_000, 30],
  [29_001, 30],
  [1, 1],
  [0, 0],
  [-1, 0],
])('si faltan %i ms, la espera es de %i segundos', (ms, segundos) => {
  const siguienteIntentoEn = new Date(AHORA.getTime() + ms);

  expect(calcularEsperaPendiente({ ...recuento(5), siguienteIntentoEn }, AHORA)).toBe(segundos);
});
