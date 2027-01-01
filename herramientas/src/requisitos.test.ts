import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createServer, type Server } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { RequisitoIncumplido } from './requisito-incumplido.ts';
import { comprobarPuertoLibre, leerEntornoLocal } from './requisitos.ts';

const COMPLETO = `DIRECCION=127.0.0.1
PUERTO=3000
BD_CONTRASENA_APP=inventada
CLAVES_DE_CIFRADO=1:${'a'.repeat(64)}
PIMIENTAS=1:${'b'.repeat(64)}
CORREO_SALIENTE=smtp://127.0.0.1:1025
CORREO_REMITENTE=oficina@ejemplo.test
CORREO_DE_CONTACTO=ayuda@ejemplo.test
NOMBRE_DE_CONTACTO=Leo
ORIGEN_PUBLICO=http://localhost:5173
`;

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

  it('si no se puede leer, no lo confunde con una variable que falta', () => {
    mkdirSync(archivo);

    expect(() => leerEntornoLocal(archivo, {})).toThrow('EISDIR');
  });

  it('usa el 5433 para la base si no se dice otro', () => {
    writeFileSync(archivo, COMPLETO);

    expect(leerEntornoLocal(archivo, {})).toMatchObject({ PUERTO: 3000, BD_PUERTO: 5433 });
  });

  it('da prioridad a las variables del sistema, como hace Node', () => {
    writeFileSync(archivo, `${COMPLETO}BD_PUERTO=5440\n`);

    expect(leerEntornoLocal(archivo, { PUERTO: '3001' })).toMatchObject({
      PUERTO: 3001,
      BD_PUERTO: 5440,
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
