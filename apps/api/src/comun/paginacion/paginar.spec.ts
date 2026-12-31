import { expect, it } from 'vitest';

import { armarPagina, calcularTramo } from './paginar.js';

it.each([
  [0, 0],
  [9, 1],
  [10, 1],
  [11, 2],
  [20, 2],
])('con %i elementos hay %i páginas', (totalElementos, totalPaginas) => {
  expect(armarPagina(1, [], totalElementos)).toEqual({
    elementos: [],
    pagina: 1,
    elementosPorPagina: 10,
    totalElementos,
    totalPaginas,
  });
});

it('cada página empieza donde acaba la anterior', () => {
  expect(calcularTramo(1)).toEqual({ skip: 0, take: 10 });
  expect(calcularTramo(3)).toEqual({ skip: 20, take: 10 });
});
