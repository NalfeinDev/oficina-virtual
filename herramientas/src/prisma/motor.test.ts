import { createHash } from 'node:crypto';
import { mkdtemp, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { gzipSync } from 'node:zlib';

import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { RequisitoIncumplido } from '../requisito-incumplido.ts';
import { prepararMotor } from './motor.ts';

const CONTENIDO = Buffer.from('motor inventado');
const MOTOR = { version: 'v1', plataforma: 'fedora' };
const CONOCIDO = {
  version: 'v1',
  huellas: { fedora: createHash('sha256').update(CONTENIDO).digest('hex') },
};
const PERMISOS = 0o777;

const descargar = vi.fn<typeof fetch>();
let carpeta: string;

beforeEach(async () => {
  carpeta = await mkdtemp(path.join(tmpdir(), 'motor-'));
  vi.stubGlobal('fetch', descargar);
  descargar.mockImplementation(async () => new Response(gzipSync(CONTENIDO)));
});

afterEach(async () => {
  vi.unstubAllGlobals();
  descargar.mockReset();
  await rm(carpeta, { recursive: true });
});

it('descarga el motor de su versión y plataforma, y lo deja listo para ejecutar', async () => {
  const archivo = await prepararMotor(MOTOR, CONOCIDO, carpeta);

  expect(descargar).toHaveBeenCalledExactlyOnceWith(
    'https://binaries.prisma.sh/all_commits/v1/fedora/schema-engine.gz',
  );
  expect(await readFile(archivo)).toEqual(CONTENIDO);
  expect((await stat(archivo)).mode & PERMISOS).toBe(0o555);
});

it('no lo descarga otra vez, pero lo comprueba siempre', async () => {
  const archivo = await prepararMotor(MOTOR, CONOCIDO, carpeta);
  expect(await prepararMotor(MOTOR, CONOCIDO, carpeta)).toBe(archivo);
  expect(descargar).toHaveBeenCalledOnce();

  await rm(archivo);
  await writeFile(archivo, 'cambiado');
  await expect(prepararMotor(MOTOR, CONOCIDO, carpeta)).rejects.toThrow('no es el esperado');
});

it('si lo descargado no es el esperado, se para y no lo guarda', async () => {
  descargar.mockResolvedValue(new Response(gzipSync('otro motor')));

  await expect(prepararMotor(MOTOR, CONOCIDO, carpeta)).rejects.toThrow('no es el esperado');
  expect(await readdir(carpeta)).toEqual([]);
});

it('sin la huella de la plataforma se para antes de descargar', async () => {
  const motor = { ...MOTOR, plataforma: 'alpine' };

  await expect(prepararMotor(motor, CONOCIDO, carpeta)).rejects.toThrow(
    'Falta la huella del motor de Prisma para alpine',
  );
  expect(descargar).not.toHaveBeenCalled();
});

it('con otra versión de Prisma se para antes de descargar', async () => {
  const motor = { ...MOTOR, version: 'v2' };

  await expect(prepararMotor(motor, CONOCIDO, carpeta)).rejects.toThrow('ha cambiado de versión');
  expect(descargar).not.toHaveBeenCalled();
});

it.each([
  ['no hay conexión', () => Promise.reject(new Error('sin red'))],
  ['el servidor falla', () => Promise.resolve(new Response('', { status: 503 }))],
])('si %s, lo explica', async (_caso, responder) => {
  descargar.mockImplementation(responder);

  await expect(prepararMotor(MOTOR, CONOCIDO, carpeta)).rejects.toThrow(RequisitoIncumplido);
});

it('un motor guardado que no se puede leer no se toma por ausente', async () => {
  const archivo = path.join(carpeta, 'archivo');
  await writeFile(archivo, '');

  await expect(prepararMotor(MOTOR, CONOCIDO, archivo)).rejects.toMatchObject({ code: 'ENOTDIR' });
});
