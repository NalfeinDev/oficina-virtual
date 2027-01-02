import { mkdtemp, readdir, readlink, rm, utimes, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { Logger } from '@nestjs/common';
import { Reader } from 'mmdb-lib';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { crearBaseDeSitios, ficharSitio } from '../../../pruebas/fabricas/base-de-sitios.js';
import { SitiosService } from './sitios.service.js';

const OVIEDO = ficharSitio('ES', 'Asturias', 'Oviedo');
const LISBOA = ficharSitio('PT', undefined, 'Lisboa');

const avisar = vi.fn<() => void>();

let carpeta: string;
let archivo: URL;
let sitios: SitiosService;

beforeEach(async () => {
  avisar.mockReset();
  vi.spyOn(Logger.prototype, 'warn').mockImplementation(avisar);
  carpeta = await mkdtemp(path.join(tmpdir(), 'sitios-'));
  archivo = pathToFileURL(path.join(carpeta, 'sitios.mmdb'));
  sitios = new SitiosService();
});

afterEach(async () => {
  vi.restoreAllMocks();
  await rm(carpeta, { recursive: true });
});

it('localiza una IP de cada tipo, y de las que no conoce no dice nada', async () => {
  await writeFile(archivo, crearBaseDeSitios({ '203.0.113.9': OVIEDO, '2001:db8:1:2::': LISBOA }));
  await sitios.releer(archivo);

  expect(sitios.localizar('203.0.113.9')).toEqual({
    ciudad: 'Oviedo',
    region: 'Asturias',
    pais: 'ES',
  });
  expect(sitios.localizar('2001:db8:1:2::/64')).toMatchObject({ ciudad: 'Lisboa', pais: 'PT' });
  for (const ip of ['203.0.113.10', '127.0.0.1', '::1', '192.168.1.20']) {
    expect(sitios.localizar(ip)).toBeUndefined();
  }
  expect(avisar).not.toHaveBeenCalled();
});

it('sin la base no dice nada, ni se queja', async () => {
  await sitios.releer(archivo);

  expect(sitios.localizar('203.0.113.9')).toBeUndefined();
  expect(avisar).not.toHaveBeenCalled();
});

it('si existe pero no se puede leer, lo apunta en el registro y sigue sin sitios', async () => {
  await writeFile(archivo, '');
  await sitios.releer(new URL(`${archivo.href}/dentro`));

  expect(sitios.localizar('203.0.113.9')).toBeUndefined();
  expect(avisar).toHaveBeenCalledOnce();
});

it('una IP imposible o una base estropeada no hacen fallar nada', async () => {
  await writeFile(archivo, crearBaseDeSitios({ '203.0.113.9': OVIEDO }));
  await sitios.releer(archivo);

  expect(sitios.localizar('no es una ip')).toBeUndefined();
  vi.spyOn(Reader.prototype, 'get').mockImplementation(() => {
    throw new RangeError('fuera de la base');
  });
  expect(sitios.localizar('203.0.113.9')).toBeUndefined();
});

it('coge la base nueva sin reiniciar; si está rota, sigue con la de antes', async () => {
  await writeFile(archivo, crearBaseDeSitios({ '203.0.113.9': OVIEDO }));
  await sitios.releer(archivo);
  await writeFile(archivo, crearBaseDeSitios({ '203.0.113.9': LISBOA }));
  await utimes(archivo, 1, 1);
  await sitios.releer(archivo);
  expect(sitios.localizar('203.0.113.9')).toMatchObject({ ciudad: 'Lisboa' });

  await writeFile(archivo, 'rota');
  await sitios.releer(archivo);

  expect(sitios.localizar('203.0.113.9')).toMatchObject({ ciudad: 'Lisboa' });
  expect(avisar).toHaveBeenCalledOnce();
});

it('si no ha cambiado, no la vuelve a leer', async () => {
  await writeFile(archivo, crearBaseDeSitios({ '203.0.113.9': OVIEDO }));
  await utimes(archivo, 1, 1);
  await sitios.releer(archivo);
  await writeFile(archivo, 'rota');
  await utimes(archivo, 1, 1);

  await sitios.releer(archivo);

  expect(avisar).not.toHaveBeenCalled();
});

it('cierra siempre el archivo: si vale, si no ha cambiado y si está roto', async () => {
  await writeFile(archivo, crearBaseDeSitios({ '203.0.113.9': OVIEDO }));
  await sitios.releer(archivo);
  await sitios.releer(archivo);
  await writeFile(archivo, 'rota');
  await utimes(archivo, 1, 1);
  await sitios.releer(archivo);

  expect(avisar).toHaveBeenCalledOnce();
  expect(await buscarAbiertos()).not.toContain(fileURLToPath(archivo));
});

async function buscarAbiertos(): Promise<(string | undefined)[]> {
  const descriptores = await readdir('/proc/self/fd');
  return Promise.all(
    descriptores.map((numero) => readlink(`/proc/self/fd/${numero}`).catch(() => undefined)),
  );
}
