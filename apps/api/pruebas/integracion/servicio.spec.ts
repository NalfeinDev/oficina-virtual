import { Controller, Get, type INestApplication, SerializeOptions } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { esquemaEstadoServicio } from '@oficina/contratos/servicio/estado-servicio';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { AppModule } from '../../src/app.module.js';
import { configurarAplicacion } from '../../src/configurar-aplicacion.js';

@Controller('indiscreto')
class ControladorIndiscreto {
  @Get()
  @SerializeOptions({ schema: esquemaEstadoServicio })
  responderDeMas() {
    return { estado: 'bien', version: 'dato-interno' };
  }
}

describe('estado del servicio', () => {
  let aplicacion: INestApplication<App>;

  beforeAll(async () => {
    const modulo = await Test.createTestingModule({
      imports: [AppModule],
      controllers: [ControladorIndiscreto],
    }).compile();
    aplicacion = modulo.createNestApplication();
    aplicacion.useLogger(false);
    configurarAplicacion(aplicacion);
    await aplicacion.init();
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

  it('una respuesta que se sale del contrato falla sin revelar el dato', async () => {
    const respuesta = await request(aplicacion.getHttpServer()).get('/api/indiscreto');

    expect(respuesta.status).toBe(500);
    expect(respuesta.text).not.toContain('dato-interno');
    expect(respuesta.text).not.toContain('version');
  });
});
