import { expect, it } from 'vitest';

import { decidirCuantasALaVez } from './cuantas-a-la-vez.ts';

const GB = 1024 ** 3;

it.each([
  ['un portátil con sitio', 12, 3 * GB, 2],
  ['con la memoria justa', 12, 3 * GB - 1, 1],
  ['con pocos núcleos, como en GitHub', 4, 14 * GB, 1],
])('%s', (_, nucleos, memoriaLibre, cuantas) => {
  expect(decidirCuantasALaVez({ nucleos, memoriaLibre })).toBe(cuantas);
});
