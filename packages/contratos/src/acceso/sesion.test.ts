import { expect, it } from 'vitest';

import { esquemaSesionActual } from './sesion.js';

const SESION = {
  nombre: 'Vera',
  correo: 'vera@ejemplo.test',
  quedanCodigosDeRecuperacion: 10,
  estaIdentificada: true,
};

it('dice quién ha entrado', () => {
  expect(esquemaSesionActual.parse(SESION)).toEqual(SESION);
});

it.each(['id', 'contrasenaHash', 'totpCifrado'])('no deja salir el campo interno %s', (campo) => {
  expect(esquemaSesionActual.safeParse({ ...SESION, [campo]: 'interno' }).success).toBe(false);
});
