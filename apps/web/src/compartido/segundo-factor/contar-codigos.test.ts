import { expect, it } from 'vitest';

import { contarCodigos, quedanPocosCodigos } from './contar-codigos';

it.each([
  [10, 'Te quedan 10 de 10.', false],
  [4, 'Te quedan 4 de 10.', false],
  [3, 'Te quedan solo 3 de 10.', true],
  [1, 'Te queda solo 1 de 10.', true],
  [0, 'No te queda ningún código de recuperación.', true],
])('con %i dice «%s»', (quedan, texto, sonPocos) => {
  expect(contarCodigos(quedan)).toBe(texto);
  expect(quedanPocosCodigos(quedan)).toBe(sonPocos);
});
