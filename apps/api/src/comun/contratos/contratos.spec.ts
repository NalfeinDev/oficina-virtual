import { Body, Controller, Get, HttpCode, Post, SerializeOptions } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { z } from 'zod';

import { Publica } from '../decoradores/publica.js';
import { crearAplicacion, ORIGEN } from '../../../pruebas/apoyo/crear-aplicacion.js';

@Publica()
@Controller('contratos')
class ControladorDeContratos {
  @Get('fuera')
  @SerializeOptions({ schema: z.object({ importeEnCentimos: z.int() }) })
  salirDelContrato() {
    return { importeEnCentimos: 'dato-interno' };
  }

  @Get('vacia')
  @HttpCode(204)
  noDevolverNada(): void {}

  @Post('sin-esquema')
  @HttpCode(204)
  recibirSinEsquema(@Body() _cuerpo: unknown): void {}
}

let aplicacion: NestExpressApplication;

beforeAll(async () => {
  ({ aplicacion } = await crearAplicacion({ controladores: [ControladorDeContratos] }));
});
afterAll(() => aplicacion.close());

it('lo que se sale del contrato no llega a la respuesta', async () => {
  const { status, text } = await request(aplicacion.getHttpServer()).get('/api/contratos/fuera');

  expect(status).toBe(500);
  expect(text).not.toContain('dato-interno');
});

it('no devolver nada no necesita contrato', async () => {
  const { status } = await request(aplicacion.getHttpServer()).get('/api/contratos/vacia');

  expect(status).toBe(204);
});

it('una entrada sin esquema no se acepta', async () => {
  const { status } = await request(aplicacion.getHttpServer())
    .post('/api/contratos/sin-esquema')
    .set('Origin', ORIGEN)
    .send({ algo: 'inventado' });

  expect(status).toBe(500);
});
