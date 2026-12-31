import { expect, it } from 'vitest';

import { esquemaErrorDeApi } from './error-de-api.js';

const ERROR = {
  codigo: 'DATOS_NO_VALIDOS',
  mensaje: 'Revisa los datos.',
  peticionId: '01941f29-7c00-7000-8000-000000000000',
};

it('admite un error, con campos o sin ellos', () => {
  expect(esquemaErrorDeApi.safeParse(ERROR).success).toBe(true);
  expect(
    esquemaErrorDeApi.safeParse({ ...ERROR, campos: { titulo: ['Escribe un título.'] } }).success,
  ).toBe(true);
  expect(esquemaErrorDeApi.safeParse({ ...ERROR, esperaEnSegundos: 30 }).success).toBe(true);
});

it.each([
  { ...ERROR, codigo: 'INVENTADO' },
  { ...ERROR, mensaje: '' },
  { ...ERROR, peticionId: '7' },
  { ...ERROR, esperaEnSegundos: 0 },
  { ...ERROR, traza: 'dato interno' },
])('rechaza un error que se sale del formato: %o', (error) => {
  expect(esquemaErrorDeApi.safeParse(error).success).toBe(false);
});
