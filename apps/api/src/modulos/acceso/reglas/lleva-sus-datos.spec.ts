import { expect, it } from 'vitest';

import { llevaSusDatos } from './lleva-sus-datos.js';

const DATOS = { correo: 'vera.lago@ejemplo.test', nombre: 'Ana Verónica' };

it.each([
  ['el correo entero', 'vera.lago@ejemplo.test!!'],
  ['lo que va antes de la arroba', 'XxVERA.LAGOxX 2026'],
  ['una parte del correo', 'el-lago-de-siempre'],
  ['el nombre sin tildes ni mayúsculas', 'soyveronica123456'],
  ['un nombre corto como palabra suelta', 'soy ana y me gusta el té'],
])('rechaza una contraseña con %s', (_caso, contrasena) => {
  expect(llevaSusDatos(contrasena, DATOS)).toBe(true);
});

it.each(['mañana iremos a la montaña', 'cuatro patos en bicicleta'])(
  'admite «%s», donde el nombre corto solo aparece dentro de otra palabra',
  (contrasena) => {
    expect(llevaSusDatos(contrasena, DATOS)).toBe(false);
  },
);
