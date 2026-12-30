import { expect, it } from 'vitest';

import { describirError } from './describir-error.js';

const DATO = 'vera@ejemplo.test';

it('cuenta el tipo, el código y dónde ha sido, pero nunca el mensaje', () => {
  const error = Object.assign(new TypeError(`Ya existe ${DATO}\n${DATO}`), {
    code: '23505',
    detail: `Key (correo)=(${DATO})`,
  });

  const descrito = describirError(error);

  expect(descrito).toMatchObject({ tipo: 'TypeError', codigo: '23505' });
  expect(descrito.traza?.[0]).toContain('describir-error.spec.ts');
  expect(JSON.stringify(descrito)).not.toContain(DATO);
});

it('admite errores sin código ni traza', () => {
  const error = new Error('detalle');
  delete error.stack;

  expect(describirError(error)).toEqual({ tipo: 'Error', traza: [] });
});

it('de lo que no es un error solo dice qué clase de valor es', () => {
  expect(describirError(DATO)).toEqual({ tipo: 'string' });
});
