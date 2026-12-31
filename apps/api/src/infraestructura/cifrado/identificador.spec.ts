import { expect, it } from 'vitest';

import { crearIdentificador, resumirIdentificador } from './identificador.js';

it('cada identificador es distinto, tiene 256 bits y cabe tal cual en una cookie', () => {
  const uno = crearIdentificador();

  expect(uno).toMatch(/^[\w-]{43}$/);
  expect(crearIdentificador()).not.toBe(uno);
});

it('lo que se guarda no es el identificador', () => {
  expect(resumirIdentificador('abc')).toBe(
    'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
  );
});
