import { expect, it } from 'vitest';

import { leerCuentaActiva } from './cuenta-activa.js';

const COMPLETA = {
  id: 'vera',
  contrasenaHash: '$argon2id$inventada',
  pimientaVersion: 1,
  totpActivadoEn: new Date('2026-12-01T10:00:00Z'),
};

it('una cuenta con el alta terminada puede entrar', () => {
  expect(leerCuentaActiva(COMPLETA)).toEqual({
    usuariaId: 'vera',
    contrasenaHash: '$argon2id$inventada',
    pimientaVersion: 1,
  });
});

it.each([
  ['no existe', null],
  ['no ha activado el segundo factor', { ...COMPLETA, totpActivadoEn: null }],
  ['no tiene contraseña', { ...COMPLETA, contrasenaHash: null, pimientaVersion: null }],
])('si la cuenta %s, no puede', (_caso, fila) => {
  expect(leerCuentaActiva(fila)).toBeUndefined();
});
