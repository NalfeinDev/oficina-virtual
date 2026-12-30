import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createServer, type Server } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import {
  comprobarDocker,
  comprobarPuertoLibre,
  leerEntornoLocal,
  RequisitoIncumplido,
} from './requisitos.ts';

describe('leerEntornoLocal', () => {
  let carpeta: string;
  let archivo: string;

  beforeEach(() => {
    carpeta = mkdtempSync(path.join(tmpdir(), 'oficina-'));
    archivo = path.join(carpeta, '.env');
  });

  afterEach(() => rmSync(carpeta, { recursive: true }));

  it('explica cómo crear el .env si no existe', () => {
    expect(() => leerEntornoLocal(archivo, {})).toThrow('cp .env.example .env');
  });

  it('dice qué variable falta', () => {
    writeFileSync(archivo, 'DIRECCION=127.0.0.1\n');

    expect(() => leerEntornoLocal(archivo, {})).toThrow(RequisitoIncumplido);
    expect(() => leerEntornoLocal(archivo, {})).toThrow('Falta PUERTO.');
  });

  it('usa el 5433 para la base si no se dice otro', () => {
    writeFileSync(archivo, 'DIRECCION=127.0.0.1\nPUERTO=3000\n');

    expect(leerEntornoLocal(archivo, {})).toEqual({
      DIRECCION: '127.0.0.1',
      PUERTO: 3000,
      puertoDeLaBase: 5433,
    });
  });

  it('da prioridad a las variables del sistema, como hace Node', () => {
    writeFileSync(archivo, 'DIRECCION=127.0.0.1\nPUERTO=3000\nBD_PUERTO=5440\n');

    expect(leerEntornoLocal(archivo, { PUERTO: '3001' })).toMatchObject({
      PUERTO: 3001,
      puertoDeLaBase: 5440,
    });
  });
});

describe('comprobarPuertoLibre', () => {
  let servidor: Server;
  let puerto: number;

  beforeEach(async () => {
    servidor = createServer();
    await new Promise<void>((resolver) => {
      servidor.listen(0, '127.0.0.1', resolver);
    });
    const direccion = servidor.address();
    if (!direccion || typeof direccion === 'string') throw new Error('Se esperaba un puerto');
    puerto = direccion.port;
  });

  afterEach(() => {
    servidor.close();
  });

  const comprobar = () =>
    comprobarPuertoLibre({
      puerto,
      direcciones: ['127.0.0.1'],
      paraQue: 'la API',
      comoCambiarlo: 'Cámbialo en el .env.',
    });

  it('dice qué puerto está ocupado, para qué era y qué hacer', async () => {
    await expect(comprobar()).rejects.toThrow(`El puerto ${puerto}, el de la API, está ocupado.`);
    await expect(comprobar()).rejects.toThrow('Cámbialo en el .env.');
  });

  it('no protesta si está libre', async () => {
    await new Promise((resolver) => {
      servidor.close(resolver);
    });

    await expect(comprobar()).resolves.toBeUndefined();
  });
});

describe('comprobarDocker', () => {
  it('pide abrir Docker Desktop si no responde', async () => {
    await expect(comprobarDocker('false')).rejects.toThrow('Abre Docker Desktop');
  });

  it('también si ni siquiera está instalado', async () => {
    await expect(comprobarDocker('programa-que-no-existe')).rejects.toThrow(RequisitoIncumplido);
  });

  it('no protesta si responde', async () => {
    await expect(comprobarDocker('true')).resolves.toBeUndefined();
  });
});
