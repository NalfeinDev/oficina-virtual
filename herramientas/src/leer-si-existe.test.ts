import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, expect, it } from 'vitest';

import { leerSiExiste } from './leer-si-existe.ts';

let carpeta: string;

beforeEach(async () => {
  carpeta = await mkdtemp(path.join(tmpdir(), 'leer-'));
});

afterEach(() => rm(carpeta, { recursive: true }));

it('lee el archivo, también si está vacío', async () => {
  const archivo = path.join(carpeta, 'uno.txt');
  await writeFile(archivo, 'hola');
  expect(leerSiExiste(archivo)).toBe('hola');

  await writeFile(archivo, '');
  expect(leerSiExiste(archivo)).toBe('');
});

it('si no existe, no dice nada; con cualquier otro fallo, avisa', () => {
  expect(leerSiExiste(path.join(carpeta, 'no-esta.txt'))).toBeUndefined();
  expect(() => leerSiExiste(carpeta)).toThrow('EISDIR');
});
