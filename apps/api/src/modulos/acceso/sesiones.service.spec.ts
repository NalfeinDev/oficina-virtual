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

it('una que ya no está guardada responde 401 y dice que se ha cerrado', async () => {
  const { status, body } = await preguntar('otro');

  expect([status, body.codigo]).toEqual([401, 'SESION_CERRADA']);
});

it.each([
  ['a los 30 días', { caducaEn: ENTRADA }],
  ['tras 7 días sin uso', { ultimoUsoEn: new Date(ENTRADA.getTime() - 7 * 24 * 60 * MINUTO) }],
])('una caducada %s responde 401, pero no dice que se haya cerrado', async (_caso, cambio) => {
  fila = { ...fila, ...cambio };
  const { status, body } = await preguntar(IDENTIFICADOR);

  expect([status, body.codigo]).toEqual([401, 'SIN_SESION']);
});

it('el uso solo se apunta si han pasado 5 minutos', async () => {
  ahora = new Date(ENTRADA.getTime() + MINUTO);
  await preguntar(IDENTIFICADOR);
  expect(fila.ultimoUsoEn).toEqual(ENTRADA);

  ahora = new Date(ENTRADA.getTime() + 5 * MINUTO);
  await preguntar(IDENTIFICADOR);
  expect(fila.ultimoUsoEn).toEqual(ahora);
});
