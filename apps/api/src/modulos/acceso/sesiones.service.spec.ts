import { createHash } from 'node:crypto';

import { Controller, Get, SerializeOptions } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { z } from 'zod';

import { crearAplicacion } from '../../../pruebas/apoyo/crear-aplicacion.js';
import { UsuariaActual } from '../../comun/decoradores/usuaria-actual.js';

const MINUTO = 60_000;
const ENTRADA = new Date('2026-12-01T10:00:00Z');
const IDENTIFICADOR = 'identificador-inventado';
const esquemaQuien = z.strictObject({ usuariaId: z.string() });

@Controller('quien')
class ControladorQuien {
  @Get()
  @SerializeOptions({ schema: esquemaQuien })
  quien(@UsuariaActual() usuariaId: string) {
    return { usuariaId };
  }
}

let aplicacion: NestExpressApplication;
let ahora: Date;
let fila: { id: string; usuariaId: string; ultimoUsoEn: Date; caducaEn: Date; verificadaEn: null };

const tablaDeSesiones = {
  findUnique: async ({ where }: { where: { identificadorHash: string } }) =>
    where.identificadorHash === createHash('sha256').update(IDENTIFICADOR).digest('hex')
      ? fila
      : null,
  updateMany: async ({ data }: { data: { ultimoUsoEn: Date } }) => {
    fila = { ...fila, ...data };
  },
};

beforeEach(async () => {
  ahora = ENTRADA;
  fila = {
    id: 'sesion',
    usuariaId: 'vera',
    ultimoUsoEn: ENTRADA,
    caducaEn: new Date('2026-12-31T10:00:00Z'),
    verificadaEn: null,
  };
  ({ aplicacion } = await crearAplicacion({
    controladores: [ControladorQuien],
    ahora: () => ahora,
    prisma: { sesion: tablaDeSesiones, onModuleDestroy: () => undefined },
  }));
});

afterEach(() => aplicacion.close());

const preguntar = (identificador: string) =>
  request(aplicacion.getHttpServer())
    .get('/api/quien')
    .set('Cookie', `__Host-sesion=${identificador}`);

it('con su cookie, la petición sabe de quién es', async () => {
  const respuesta = await preguntar(IDENTIFICADOR);

  expect(respuesta.body).toEqual({ usuariaId: 'vera' });
});

it('sin una sesión guardada, o ya caducada, responde 401', async () => {
  expect((await preguntar('otro')).status).toBe(401);
  ahora = fila.caducaEn;
  expect((await preguntar(IDENTIFICADOR)).status).toBe(401);
});

it('el uso solo se apunta si han pasado 5 minutos', async () => {
  ahora = new Date(ENTRADA.getTime() + MINUTO);
  await preguntar(IDENTIFICADOR);
  expect(fila.ultimoUsoEn).toEqual(ENTRADA);

  ahora = new Date(ENTRADA.getTime() + 5 * MINUTO);
  await preguntar(IDENTIFICADOR);
  expect(fila.ultimoUsoEn).toEqual(ahora);
});
