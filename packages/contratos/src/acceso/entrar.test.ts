import { expect, it } from 'vitest';

import { esquemaContrasenaNueva } from './contrasena.js';
import { esquemaEntrar } from './entrar.js';

const DATOS = { correo: 'vera@ejemplo.test', contrasena: 'una frase cualquiera' };

const correoDe = (largo: number) => `${'a'.repeat(largo - 7)}@b.test`;

function camposConError(datos: object): string[] {
  const { error } = esquemaEntrar.safeParse(datos);
  return error?.issues.map(({ path }) => path.join('.')) ?? [];
}

it.each(['Vera@Ejemplo.TEST', '  vera@ejemplo.test\n'])(
  'el correo "%s" es el mismo sin mayúsculas ni espacios alrededor',
  (correo) => {
    expect(esquemaEntrar.parse({ ...DATOS, correo }).correo).toBe('vera@ejemplo.test');
  },
);

it.each([
  '',
  '   ',
  'vera',
  'vera@',
  '@ejemplo.test',
  'a@b@c',
  've ra@ejemplo.test',
  've\u0000ra@ejemplo.test',
  'vera@ejemplo\u007F.test',
])('el correo "%s" no vale', (correo) => {
  expect(camposConError({ ...DATOS, correo })).toContain('correo');
});

it('un correo de más de 254 caracteres no vale', () => {
  expect(camposConError({ ...DATOS, correo: correoDe(254) })).toEqual([]);
  expect(camposConError({ ...DATOS, correo: correoDe(255) })).toEqual(['correo']);
});

it.each([
  [0, false],
  [1, true],
  [128, true],
  [129, false],
])('para entrar, una contraseña de %i caracteres: %s', (largo, vale) => {
  const { success } = esquemaEntrar.safeParse({ ...DATOS, contrasena: 'a'.repeat(largo) });

  expect(success).toBe(vale);
});

it.each([
  [14, false],
  [15, true],
  [128, true],
  [129, false],
])('una contraseña nueva de %i caracteres: %s', (largo, vale) => {
  expect(esquemaContrasenaNueva.safeParse('a'.repeat(largo)).success).toBe(vale);
  expect(esquemaContrasenaNueva.safeParse('🌱'.repeat(largo)).success).toBe(vale);
});

it('los espacios de la contraseña se conservan y las tildes se escriben de una sola forma', () => {
  const descompuesta = ' canción de otoño '.normalize('NFD');

  expect(esquemaEntrar.parse({ ...DATOS, contrasena: descompuesta }).contrasena).toBe(
    ' canción de otoño '.normalize('NFC'),
  );
  expect(esquemaContrasenaNueva.parse(descompuesta)).toBe(' canción de otoño '.normalize('NFC'));
});

it('no admite campos de más', () => {
  expect(esquemaEntrar.safeParse({ ...DATOS, usuariaId: 'otra' }).success).toBe(false);
});
