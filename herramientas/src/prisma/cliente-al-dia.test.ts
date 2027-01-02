import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, expect, it } from 'vitest';

import { estaAlDia } from './cliente-al-dia.ts';

const ESQUEMA = 'model Tarea {\n  id String @default("a")\n}\n';
let api: string;

function escribir(archivo: string, texto: string) {
  const ruta = path.join(api, archivo);
  mkdirSync(path.dirname(ruta), { recursive: true });
  writeFileSync(ruta, texto);
}

beforeEach(() => {
  api = mkdtempSync(path.join(tmpdir(), 'oficina-'));
  escribir('prisma/schema.prisma', ESQUEMA);
  escribir('node_modules/prisma/package.json', '{ "version": "7.0.1" }');
  escribir(
    'src/generado/prisma/internal/class.ts',
    `const config = {\n  "clientVersion": "7.0.1",\n  "inlineSchema": ${JSON.stringify(ESQUEMA)}\n}`,
  );
});
afterEach(() => rmSync(api, { recursive: true }));

it('con el mismo esquema y la misma versión no hay que generarlo otra vez', () => {
  expect(estaAlDia(api)).toBe(true);
});

it.each([
  ['cambia el esquema', 'prisma/schema.prisma', `${ESQUEMA}\n`],
  ['cambia la versión de Prisma', 'node_modules/prisma/package.json', '{ "version": "7.0.2" }'],
  ['se quedó a medias', 'src/generado/prisma/internal/class.ts', ''],
])('si %s, hay que generarlo', (_, archivo, texto) => {
  escribir(archivo, texto);

  expect(estaAlDia(api)).toBe(false);
});

it('sin cliente, hay que generarlo', () => {
  rmSync(path.join(api, 'src'), { recursive: true });

  expect(estaAlDia(api)).toBe(false);
});
