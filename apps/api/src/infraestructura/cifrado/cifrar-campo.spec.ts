import { expect, it } from 'vitest';

import { anadirClave, crearLlavero } from '../../../pruebas/apoyo/llavero.js';
import { cifrar, type DatoCifrado, descifrar, leerVersionDeLaClave } from './cifrar-campo.js';

const LUGAR = {
  tabla: 'usuarias',
  campo: 'totp_cifrado',
  registroId: 'registro-1',
  usuariaId: 'vera',
};
const TEXTO = 'secreto inventado';
const llavero = crearLlavero(1);

const cambiarByte = (dato: DatoCifrado, posicion: number) =>
  dato.map((byte, indice) => (indice === posicion ? byte ^ 1 : byte));

it.each([
  ['vacío', ''],
  ['con tildes y emojis', 'Cigüeña, ñandú 👩🏽‍💻'],
  ['largo', 'á'.repeat(100_000)],
])('ida y vuelta de un texto %s', (_caso, texto) => {
  expect(descifrar(cifrar(texto, LUGAR, llavero), LUGAR, llavero)).toBe(texto);
});

it('no se lee a simple vista, y cada escritura es distinta', () => {
  const uno = cifrar(TEXTO, LUGAR, llavero);
  const otro = cifrar(TEXTO, LUGAR, llavero);

  expect(Buffer.from(uno).includes(TEXTO)).toBe(false);
  expect(uno).not.toEqual(otro);
});

it.each([
  ['la versión', 0],
  ['el vector', 1],
  ['la etiqueta', 13],
  ['el texto', 29],
])('si se cambia un bit de %s, se rechaza', (_parte, posicion) => {
  const dato = cambiarByte(cifrar(TEXTO, LUGAR, llavero), posicion);

  expect(() => descifrar(dato, LUGAR, llavero)).toThrow(Error);
});

it.each([0, 1, 13, 28])('un dato cortado a %i bytes se rechaza', (bytes) => {
  const dato = cifrar(TEXTO, LUGAR, llavero).slice(0, bytes);

  expect(() => descifrar(dato, LUGAR, llavero)).toThrow(Error);
});

it.each([
  { tabla: 'accesos_pendientes' },
  { campo: 'otro_cifrado' },
  { registroId: 'registro-2' },
  { usuariaId: 'otra' },
  { registroId: 'registro-1","vera', usuariaId: '' },
])('movido de sitio no se lee: %o', (cambio) => {
  const dato = cifrar(TEXTO, LUGAR, llavero);

  expect(() => descifrar(dato, { ...LUGAR, ...cambio }, llavero)).toThrow(Error);
});

it('con otra clave de la misma versión no se lee', () => {
  const dato = cifrar(TEXTO, LUGAR, llavero);

  expect(() => descifrar(dato, LUGAR, crearLlavero(1))).toThrow(Error);
});

it('con una clave nueva se escribe con ella y se sigue leyendo lo anterior', () => {
  const ampliado = anadirClave(llavero, 2);
  const antiguo = cifrar(TEXTO, LUGAR, llavero);
  const nuevo = cifrar(TEXTO, LUGAR, ampliado);

  expect([antiguo, nuevo].map(leerVersionDeLaClave)).toEqual([1, 2]);
  expect(descifrar(antiguo, LUGAR, ampliado)).toBe(TEXTO);
  expect(() => descifrar(nuevo, LUGAR, llavero)).toThrow(
    'Falta la versión 2 de la clave de cifrado',
  );
});
