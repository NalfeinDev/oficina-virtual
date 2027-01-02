import { expect, it } from 'vitest';

import { medirContrasena } from './largo-de-la-contrasena';

it.each([
  [0, '15 caracteres o más. Una frase tuya va perfecta.', 0, false],
  [9, 'Te faltan 6.', 0.6, false],
  [14, 'Te falta 1.', 14 / 15, false],
  [15, '¡Larga de sobra!', 1, true],
  [128, '¡Larga de sobra!', 1, true],
  [129, 'Te sobra 1.', 1, false],
  [131, 'Te sobran 3.', 1, false],
])('con %i caracteres dice «%s»', (caracteres, texto, parteCompleta, esSuficiente) => {
  expect(medirContrasena('a'.repeat(caracteres))).toEqual({ texto, parteCompleta, esSuficiente });
});

it('cuenta lo que se ve: una tilde suelta o un emoji son uno', () => {
  expect(medirContrasena('e\u0301🔑').texto).toBe('Te faltan 13.');
});
