import type { Client } from 'pg';
import { afterAll, beforeAll, expect, it } from 'vitest';

import { conectarComo } from '../conexion.js';

let app: Client;

beforeAll(async () => {
  app = await conectarComo('oficina_app');
});

afterAll(() => app.end());

it('ordena en español: tildes y mayúsculas no separan, y la ñ va entre la n y la o', async () => {
  const desordenadas = ['zumo', 'ñu', 'nube', 'oca', 'árbol', 'barco', 'Ana', 'azul'];

  const { rows } = await app.query<{ palabra: string }>(
    'SELECT palabra FROM unnest($1::text[]) AS palabra ORDER BY palabra',
    [desordenadas],
  );

  expect(rows.map(({ palabra }) => palabra)).toEqual([
    'Ana',
    'árbol',
    'azul',
    'barco',
    'nube',
    'ñu',
    'oca',
    'zumo',
  ]);
});
