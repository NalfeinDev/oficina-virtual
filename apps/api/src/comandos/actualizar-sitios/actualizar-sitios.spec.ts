import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';

import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { crearBaseDeSitios, ficharSitio } from '../../../pruebas/fabricas/base-de-sitios.js';
import { actualizarSitios } from './actualizar-sitios.js';

const PRIMERO_DE_ANIO = new Date('2027-01-01T00:30:00Z');
const BASE = crearBaseDeSitios({ '203.0.113.9': ficharSitio('ES', 'Asturias', 'Oviedo') });

const pedir = vi.fn<typeof fetch>();

let carpeta: string;
let archivo: URL;

beforeEach(async () => {
  pedir.mockReset();
  vi.stubGlobal('fetch', pedir);
  carpeta = await mkdtemp(path.join(tmpdir(), 'sitios-'));
  archivo = pathToFileURL(path.join(carpeta, 'datos', 'sitios.mmdb'));
});

afterEach(async () => {
  vi.unstubAllGlobals();
  await rm(carpeta, { recursive: true });
});

const responder = (contenido: Buffer) => new Response(new Uint8Array(gzipSync(contenido)));

it('descarga la del mes y la guarda', async () => {
  pedir.mockResolvedValue(responder(BASE));

  const { haIdoBien, mensaje } = await actualizarSitios(archivo, PRIMERO_DE_ANIO);

  expect(haIdoBien).toBe(true);
  expect(mensaje).toContain('2027-01');
  expect(pedir).toHaveBeenCalledExactlyOnceWith(
    'https://download.db-ip.com/free/dbip-city-lite-2027-01.mmdb.gz',
    expect.objectContaining({ redirect: 'error' }),
  );
  expect((await readFile(archivo)).equals(BASE)).toBe(true);
});

it('si la del mes aún no está, coge la anterior, también en enero', async () => {
  pedir
    .mockResolvedValueOnce(new Response(null, { status: 404 }))
    .mockResolvedValueOnce(responder(BASE));

  expect((await actualizarSitios(archivo, PRIMERO_DE_ANIO)).mensaje).toContain('2026-12');
});

it.each([
  ['no hay ninguna', async () => new Response(null, { status: 404 })],
  ['el servicio falla', async () => new Response(null, { status: 500 })],
  ['no viene comprimida', async () => new Response('<html>')],
  ['es otra base', async () => responder(crearBaseDeSitios({}, 'Otra'))],
  ['no hay red', () => Promise.reject(new TypeError('fetch failed'))],
])('si %s, deja la de antes y no guarda nada a medias', async (_caso, contestar) => {
  pedir.mockResolvedValueOnce(responder(BASE));
  await actualizarSitios(archivo, PRIMERO_DE_ANIO);
  pedir.mockImplementation(contestar);

  const { haIdoBien, mensaje } = await actualizarSitios(archivo, PRIMERO_DE_ANIO);

  expect(haIdoBien).toBe(false);
  expect(mensaje).toContain('sigue en su sitio');
  expect((await readFile(archivo)).equals(BASE)).toBe(true);
  expect(await readdir(path.join(carpeta, 'datos'))).toEqual(['sitios.mmdb']);
});
