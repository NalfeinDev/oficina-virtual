import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { afterAll, beforeAll, expect, it } from 'vitest';

import { crearAplicacion } from '../apoyo/crear-aplicacion.js';

let aplicacion: NestExpressApplication;

beforeAll(async () => {
  ({ aplicacion } = await crearAplicacion());
});

afterAll(() => aplicacion.close());

it('GET /api/servicio/estado responde lo que dice el contrato', async () => {
  const respuesta = await request(aplicacion.getHttpServer()).get('/api/servicio/estado');

  expect(respuesta.status).toBe(200);
  expect(respuesta.body).toEqual({ estado: 'bien' });
});

it('no existe fuera de /api', async () => {
  const respuesta = await request(aplicacion.getHttpServer()).get('/servicio/estado');

  expect(respuesta.status).toBe(404);
});
