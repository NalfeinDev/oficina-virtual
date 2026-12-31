import { expect, it } from 'vitest';

import {
  esquemaAbrirAlta,
  esquemaAltaAbierta,
  esquemaElegirContrasena,
  esquemaNombre,
  esquemaTerminarAlta,
} from './alta.js';
import { esquemaCodigosDeRecuperacion, esquemaSecretoNuevo } from './segundo-factor.js';

it.each([
  ['', false],
  ['   ', false],
  ['V', true],
  ['v'.repeat(100), true],
  ['v'.repeat(101), false],
  ['Ve\u0000ra', false],
  ['Ve\nra', false],
])('el nombre «%s»: %s', (nombre, vale) => {
  expect(esquemaNombre.safeParse(nombre).success).toBe(vale);
});

it('el nombre se guarda sin espacios alrededor', () => {
  expect(esquemaNombre.parse('  Vera Lago ')).toBe('Vera Lago');
});

it.each([
  [esquemaAbrirAlta, { secreto: '' }],
  [esquemaAbrirAlta, { secreto: 'a'.repeat(101) }],
  [esquemaElegirContrasena, { contrasena: 'a'.repeat(14) }],
  [esquemaTerminarAlta, { codigo: '12345' }],
  [esquemaAltaAbierta, { nombre: 'Vera', correo: 'vera@ejemplo.test', id: 'interno' }],
  [esquemaSecretoNuevo, { secreto: 'ABC', direccion: 'https://ejemplo.test' }],
  [esquemaCodigosDeRecuperacion, { codigos: Array.from({ length: 9 }, () => 'A') }],
])('rechaza lo que no encaja: %#', (esquema, datos) => {
  expect(esquema.safeParse(datos).success).toBe(false);
});
