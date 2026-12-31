import { expect, it } from 'vitest';
import { z } from 'zod';

import { crearEsquemaDePagina, esquemaPeticionDePagina } from './paginacion.js';

const esquema = crearEsquemaDePagina(z.string());

const crearPagina = (cuantos: number) => ({
  elementos: Array.from({ length: cuantos }, () => 'uno'),
  pagina: 1,
  elementosPorPagina: 10,
  totalElementos: cuantos,
  totalPaginas: 1,
});

it('sin decir página es la primera', () => {
  expect(esquemaPeticionDePagina.parse({})).toEqual({ pagina: 1 });
  expect(esquemaPeticionDePagina.parse({ pagina: '12' })).toEqual({ pagina: 12 });
});

it.each(['0', '-1', '1.5', '1e3', '', 'dos', '1000000', ['1', '2']])(
  'la página %j no es válida',
  (pagina) => {
    expect(esquemaPeticionDePagina.safeParse({ pagina }).success).toBe(false);
  },
);

it('el tamaño no se puede pedir', () => {
  expect(esquemaPeticionDePagina.safeParse({ elementosPorPagina: '100' }).success).toBe(false);
});

it('una página lleva diez elementos como mucho', () => {
  expect(esquema.safeParse(crearPagina(0)).success).toBe(true);
  expect(esquema.safeParse(crearPagina(10)).success).toBe(true);
  expect(esquema.safeParse(crearPagina(11)).success).toBe(false);
});
