import { expect, it } from 'vitest';

import { DEPARTAMENTOS, esquemaDepartamento } from './departamento.js';

it('hay nueve departamentos, sin repetir', () => {
  expect(new Set(DEPARTAMENTOS).size).toBe(9);
  expect(DEPARTAMENTOS).toHaveLength(9);
});

it('los identificadores sirven tal cual en una dirección', () => {
  for (const departamento of DEPARTAMENTOS) expect(departamento).toMatch(/^[a-z]+$/);
});

it.each(['', 'Salud', 'ajustes'])('rechaza "%s"', (valor) => {
  expect(esquemaDepartamento.safeParse(valor).success).toBe(false);
});
