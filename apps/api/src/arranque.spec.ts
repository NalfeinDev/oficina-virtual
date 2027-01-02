import { once } from 'node:events';
import { createServer, type Server } from 'node:net';

import { type INestApplication, Logger } from '@nestjs/common';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { arrancar } from './arranque.js';
import { EnviosService } from './infraestructura/correo-saliente/envios.service.js';

const DIRECCION = '127.0.0.1';
const ENTORNO = {
  DIRECCION,
  BD_CONTRASENA_APP: 'inventada',
  CLAVES_DE_CIFRADO: `1:${'a'.repeat(64)}`,
  PIMIENTAS: `1:${'b'.repeat(64)}`,
  CORREO_SALIENTE: 'smtp://127.0.0.1:1025',
  CORREO_REMITENTE: 'oficina@ejemplo.test',
  CORREO_DE_CONTACTO: 'ayuda@ejemplo.test',
  NOMBRE_DE_CONTACTO: 'Leo',
  ORIGEN_PUBLICO: 'http://localhost:5173',
};

let ocupante: Server;
let puerto: string;
let aplicacion: INestApplication | undefined;

beforeEach(async () => {
  Logger.overrideLogger(false);
  ocupante = createServer().listen(0, DIRECCION);
  await once(ocupante, 'listening');
  const direccion = ocupante.address();
  if (!direccion || typeof direccion === 'string') throw new Error('Se esperaba un puerto');
  puerto = String(direccion.port);
});

afterEach(async () => {
  await aplicacion?.close();
  aplicacion = undefined;
  ocupante.close();
  process.exitCode = undefined;
  vi.restoreAllMocks();
});

it('atiende en la dirección y el puerto de las variables, y solo dentro de /api', async () => {
  ocupante.close();
  await once(ocupante, 'close');
  aplicacion = await arrancar({ ...ENTORNO, PUERTO: puerto });

  const respuesta = await fetch(`http://${DIRECCION}:${puerto}/api/servicio/estado`);
  expect(await respuesta.json()).toEqual({ estado: 'bien' });
  expect((await fetch(`http://${DIRECCION}:${puerto}/servicio/estado`)).status).toBe(404);
});

it('si falta una variable lo explica sin traza y termina con error', async () => {
  const registrar = vi.spyOn(Logger.prototype, 'error').mockReturnValue();
  aplicacion = await arrancar(ENTORNO);

  expect(aplicacion).toBeUndefined();
  expect(registrar).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('Falta PUERTO.'));
  expect(process.exitCode).toBe(1);
});

it('publicada, no arranca si finge la IP, y dice qué quitar', async () => {
  const registrar = vi.spyOn(Logger.prototype, 'error').mockReturnValue();
  aplicacion = await arrancar({
    ...ENTORNO,
    PUERTO: puerto,
    ORIGEN_PUBLICO: 'https://oficina.test',
    PROXIES_DE_CONFIANZA: '10.0.0.1',
    IP_DE_PRUEBA: '81.2.69.142',
  });

  expect(aplicacion).toBeUndefined();
  expect(registrar).toHaveBeenCalledExactlyOnceWith(
    expect.stringMatching(/IP_DE_PRUEBA.*En producción, quítala/),
  );
  expect(process.exitCode).toBe(1);
});

it('al apagarse espera a los correos que están saliendo', async () => {
  const terminar = vi.spyOn(process, 'kill').mockReturnValue(true);
  ocupante.close();
  await once(ocupante, 'close');
  aplicacion = await arrancar({ ...ENTORNO, PUERTO: puerto });
  const carta = Promise.withResolvers<never>();
  aplicacion?.get(EnviosService).encargar(() => carta.promise);

  process.emit('SIGTERM', 'SIGTERM');
  await expect(fetch(`http://${DIRECCION}:${puerto}/api/servicio/estado`)).resolves.toBeDefined();
  expect(terminar).not.toHaveBeenCalled();
  carta.reject(new Error('No sale'));

  await vi.waitFor(() => expect(terminar).toHaveBeenCalledWith(process.pid, 'SIGTERM'));
});

it('no esconde los demás errores, como un puerto ocupado', async () => {
  await expect(arrancar({ ...ENTORNO, PUERTO: puerto })).rejects.toThrow('EADDRINUSE');
});
