import { Secret } from 'otpauth';
import { expect, it } from 'vitest';

import { buscarIntervalo, esElUltimoUsado } from './totp.js';

const EJEMPLO_DEL_RFC_6238 = Secret.fromLatin1('12345678901234567890').base32;
const OTRO_EJEMPLO = Secret.fromLatin1('09876543210987654321').base32;
const CODIGO = '081804';
const INTERVALO = 37_037_036n;
const INICIO = Number(INTERVALO) * 30_000;

const buscar = (ms: number, cambios: Partial<Parameters<typeof buscarIntervalo>[0]> = {}) =>
  buscarIntervalo(
    { codigo: CODIGO, secreto: EJEMPLO_DEL_RFC_6238, ultimoIntervalo: null, ...cambios },
    new Date(ms),
  );

it.each([
  ['dos intervalos antes', INICIO - 30_001, undefined],
  ['en el intervalo anterior', INICIO - 30_000, INTERVALO],
  ['al empezar el suyo', INICIO, INTERVALO],
  ['al acabar el siguiente', INICIO + 59_999, INTERVALO],
  ['dos intervalos después', INICIO + 60_000, undefined],
])('un código %s', (_caso, ms, intervalo) => {
  expect(buscar(ms)).toBe(intervalo);
});

it('el mismo código no vale otra vez, ni uno anterior al último usado', () => {
  expect(buscar(INICIO, { ultimoIntervalo: INTERVALO - 1n })).toBe(INTERVALO);
  expect(buscar(INICIO, { ultimoIntervalo: INTERVALO })).toBeUndefined();
  expect(buscar(INICIO, { ultimoIntervalo: INTERVALO + 1n })).toBeUndefined();
});

it.each(['081805', '81804', '0818040', 'abcdef', ''])('el código «%s» no vale', (codigo) => {
  expect(buscar(INICIO, { codigo })).toBeUndefined();
});

it('el código de otra cuenta no vale', () => {
  expect(buscar(INICIO, { secreto: OTRO_EJEMPLO })).toBeUndefined();
});

it.each([
  ['el último que entró', CODIGO, INTERVALO, true],
  ['uno que nunca ha valido', '081805', INTERVALO, false],
  ['uno anterior al último, sin usar', CODIGO, INTERVALO + 1n, false],
  ['uno posterior al último', CODIGO, INTERVALO - 1n, false],
  ['el primero de la cuenta', CODIGO, null, false],
])('reconoce si es el último usado: %s', (_caso, codigo, ultimoIntervalo, usado) => {
  expect(esElUltimoUsado({ codigo, secreto: EJEMPLO_DEL_RFC_6238, ultimoIntervalo })).toBe(usado);
});
