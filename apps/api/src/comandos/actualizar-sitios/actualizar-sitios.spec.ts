import { createHash } from 'node:crypto';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';

import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { crearBaseDeSitios, ficharSitio } from '../../../pruebas/fabricas/base-de-sitios.js';
import { actualizarSitios } from './actualizar-sitios.js';

const PRIMERO_DE_ANIO = new Date('2027-01-01T00:30:00Z');
const CONOCIDAS = {
  '1.1.1.1': ficharSitio('AU'),
  '8.8.8.8': ficharSitio('US'),
  '193.0.6.139': ficharSitio('NL'),
};
const BASE = crearBaseDeSitios({
  ...CONOCIDAS,
  '203.0.113.9': ficharSitio('ES', 'Asturias', 'Oviedo'),
});
const DESCARGA = 'https://download.db-ip.com/free/dbip-city-lite-';
const MEGA = 1024 * 1024;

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

const comprimir = (contenido: Buffer) => new Response(new Uint8Array(gzipSync(contenido)));
const sumar = (contenido: Buffer) => createHash('sha1').update(contenido).digest('hex');

const escribirFicha = (formato: string, suma: string) =>
  `<dt>SHA1SUM</dt>\n<dd class="small">${suma}</dd>
  <a href='${DESCARGA}2027-01.${formato}.gz' class='btn'>Descargar</a>`;
const publicar = (suma: string) =>
  new Response(escribirFicha('csv', 'c'.repeat(40)) + escribirFicha('mmdb', suma));

type Contestar = (direccion: string) => Response;

function servir(base: Contestar, pagina: Contestar = () => publicar(sumar(BASE))): void {
  pedir.mockImplementation(async (peticion) => {
    const { url } = new Request(peticion);
    return url.startsWith(DESCARGA) ? base(url) : pagina(url);
  });
}

const actualizar = () => actualizarSitios(archivo, PRIMERO_DE_ANIO);

it('descarga la del mes, compara su suma y la guarda', async () => {
  servir(() => comprimir(BASE));

  const { haIdoBien, mensaje } = await actualizar();

  expect(haIdoBien).toBe(true);
  expect(mensaje).toContain('2027-01');
  expect(mensaje).toContain('La suma de comprobación coincide');
  expect(pedir.mock.calls.map(([direccion]) => direccion)).toEqual([
    `${DESCARGA}2027-01.mmdb.gz`,
    'https://db-ip.com/db/download/ip-to-city-lite',
  ]);
  for (const [, opciones] of pedir.mock.calls)
    expect(opciones).toMatchObject({ redirect: 'error' });
  expect((await readFile(archivo)).equals(BASE)).toBe(true);
});

it('si la del mes aún no está, coge la anterior, también en enero', async () => {
  servir((direccion) =>
    direccion.includes('2027-01') ? new Response(null, { status: 404 }) : comprimir(BASE),
  );

  expect((await actualizar()).mensaje).toContain('2026-12');
});

it.each([
  ['la página falla', () => new Response(null, { status: 500 })],
  ['ya no la trae', () => new Response('<html></html>')],
  ['no hay red', () => Response.error()],
  ['la página es enorme', () => new Response('a', { headers: { 'content-length': '2000000' } })],
])('si no se encuentra la suma porque %s, lo dice y la guarda', async (_caso, pagina) => {
  servir(() => comprimir(BASE), pagina);

  const { haIdoBien, mensaje } = await actualizar();

  expect(haIdoBien).toBe(true);
  expect(mensaje).toContain('No se ha encontrado su suma');
});

function mandarSinFin(): Response {
  const trozo = new Uint8Array(32 * MEGA);
  return new Response(
    new ReadableStream<Uint8Array>({
      pull: (control) => control.enqueue(trozo),
    }),
  );
}

const enorme = () => new Response('a', { headers: { 'content-length': String(151 * MEGA) } });
const sinSuma = () => new Response('');

it.each<[string, Contestar, Contestar?]>([
  ['no hay ninguna', () => new Response(null, { status: 404 })],
  ['el servicio falla', () => new Response(null, { status: 500 })],
  ['viene vacía', () => new Response(null)],
  ['no viene comprimida', () => new Response('<html>')],
  ['dice que es enorme', enorme],
  ['no se acaba nunca', mandarSinFin],
  ['la suma no coincide', () => comprimir(BASE), () => publicar('a'.repeat(40))],
  ['es otra base', () => comprimir(crearBaseDeSitios(CONOCIDAS, 'Otra')), sinSuma],
  ['está cortada', () => comprimir(BASE.subarray(0, BASE.length / 2)), sinSuma],
  [
    'se abre, pero no sabe nada',
    () => comprimir(crearBaseDeSitios({ '203.0.113.9': ficharSitio('ES') })),
    sinSuma,
  ],
  [
    'no hay red',
    () => {
      throw new TypeError('fetch failed');
    },
  ],
])('si %s, deja la de antes y no guarda nada a medias', async (_caso, contestar, pagina) => {
  servir(() => comprimir(BASE));
  await actualizar();
  servir(contestar, pagina);

  const { haIdoBien, mensaje } = await actualizar();

  expect(haIdoBien).toBe(false);
  expect(mensaje).toContain('sigue en su sitio');
  expect((await readFile(archivo)).equals(BASE)).toBe(true);
  expect(await readdir(path.join(carpeta, 'datos'))).toEqual(['sitios.mmdb']);
});
