import { expect, it } from 'vitest';

import { esquemaIdDeTarea, juntarId, separarId } from './id-de-tarea.js';

const SERIE = '0f8fad5b-d9cb-469f-a165-70867728950e';

it('el id de un día lleva el de su serie', () => {
  const id = juntarId(SERIE, '2028-02-29');
  expect(esquemaIdDeTarea.safeParse(id).success).toBe(true);
  expect(separarId(id)).toEqual({ serie: SERIE, dia: '2028-02-29' });
  expect(separarId(SERIE)).toEqual({ serie: SERIE, dia: undefined });
});

it.each([
  '',
  'otra',
  SERIE.toUpperCase(),
  `${SERIE}@`,
  `${SERIE}@2027-02-29`,
  `${SERIE}@2027-01-02@2027-01-03`,
])('no vale «%s»', (id) => {
  expect(esquemaIdDeTarea.safeParse(id).success).toBe(false);
});
