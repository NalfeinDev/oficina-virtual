import { expect, it } from 'vitest';

import { calcularSegundosRestantes, redactarEspera } from './cuenta-atras';

it.each([
  [1, '1 segundo'],
  [59, '59 segundos'],
  [60, '1 minuto'],
  [61, '1 minuto y 1 segundo'],
  [900, '15 minutos'],
  [3599, '59 minutos y 59 segundos'],
  [3600, '1 hora'],
  [3601, '1 hora y 1 minuto'],
  [86_400, '24 horas'],
])('%i segundos se leen «%s»', (segundos, texto) => {
  expect(redactarEspera(segundos)).toBe(texto);
});

it.each([
  [10_000, 10],
  [9_001, 10],
  [1, 1],
  [0, 0],
  [-5_000, 0],
])('si faltan %i ms, quedan %i segundos', (ms, segundos) => {
  expect(calcularSegundosRestantes(100_000 + ms, 100_000)).toBe(segundos);
});
