import { expect, it } from 'vitest';

import { FICHAS_DE_DEPARTAMENTOS } from './departamentos';

it('ningún nombre ni avatar se repite', () => {
  const fichas = Object.values(FICHAS_DE_DEPARTAMENTOS);

  expect(new Set(fichas.map(({ nombre }) => nombre)).size).toBe(fichas.length);
  expect(new Set(fichas.map(({ avatar }) => avatar)).size).toBe(fichas.length);
});
