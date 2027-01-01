import { expect, it } from 'vitest';

import { calcularTramoDelGrupo } from './repartir-tramo.js';

it.each([
  ['cabe entero', 0, { antes: 1, tamanio: 3 }, { skip: 0, take: 3 }],
  ['llena lo que queda de la página', 0, { antes: 4, tamanio: 20 }, { skip: 0, take: 6 }],
  ['sigue donde se quedó', 10, { antes: 4, tamanio: 20 }, { skip: 6, take: 10 }],
  ['acaba en esta página', 10, { antes: 1, tamanio: 12 }, { skip: 9, take: 3 }],
])('un grupo que %s', (_, skip, grupo, tramo) => {
  expect(calcularTramoDelGrupo({ skip, take: 10 }, grupo)).toEqual(tramo);
});

it.each([
  ['está vacío', 0, { antes: 1, tamanio: 0 }],
  ['empieza justo en la página siguiente', 0, { antes: 10, tamanio: 5 }],
  ['acabó justo en la anterior', 10, { antes: 1, tamanio: 9 }],
])('de un grupo que %s no coge nada', (_, skip, grupo) => {
  expect(calcularTramoDelGrupo({ skip, take: 10 }, grupo).take).toBe(0);
});
