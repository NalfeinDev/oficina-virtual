import { createHash, randomBytes } from 'node:crypto';

import { Controller, Get, SerializeOptions } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { Client } from 'pg';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, expect, inject, it } from 'vitest';
import { z } from 'zod';

import { UsuariaActual } from '../../src/comun/decoradores/usuaria-actual.js';
import { crearAplicacion } from '../apoyo/crear-aplicacion.js';
import { conectarComo } from '../conexion.js';

const MINUTO = 60_000;
const DIA = 24 * 60 * MINUTO;
const ENTRADA = new Date('2026-12-01T10:00:00Z');

const esquemaQuien = z.strictObject({ usuariaId: z.uuid() });

@Controller('quien')
class ControladorQuien {
  @Get()
  @SerializeOptions({ schema: esquemaQuien })
  quien(@UsuariaActual() usuariaId: string) {
    return { usuariaId };
  }
}

let aplicacion: NestExpressApplication;
let base: Client;
let migraciones: Client;
const propias: string[] = [];
let ahora: Date;

beforeAll(async () => {
  const { puerto, contrasenas } = inject('baseDePruebas');
  base = await conectarComo('oficina_app');
  migraciones = await conectarComo('oficina_migraciones');
  ({ aplicacion } = await crearAplicacion({
    controladores: [ControladorQuien],
    entorno: { BD_PUERTO: puerto, BD_CONTRASENA_APP: contrasenas.oficina_app },
    ahora: () => ahora,
  }));
});

beforeEach(() => {
  ahora = ENTRADA;
});

afterAll(async () => {
  await aplicacion.close();
  await migraciones.query('DELETE FROM usuarias WHERE id = ANY($1)', [propias]);
  await Promise.all([base.end(), migraciones.end()]);
});

async function abrirSesion() {
  const identificador = randomBytes(32).toString('base64url');
  const { rows: usuarias } = await base.query<{ id: string }>(
    'INSERT INTO usuarias (correo, nombre) VALUES ($1, $2) RETURNING id',
    [`${randomBytes(8).toString('hex')}@ejemplo.test`, 'Vera'],
  );
  const usuariaId = usuarias[0]?.id ?? '';
  propias.push(usuariaId);
  const { rows: sesiones } = await base.query<{ id: string }>(
    `INSERT INTO sesiones (usuaria_id, identificador_hash, dispositivo, ultimo_uso_en, caduca_en, creado_en)
     VALUES ($1, $2, 'Prueba', $3, $4, $3) RETURNING id`,
    [
      usuariaId,
      createHash('sha256').update(identificador).digest('hex'),
      ENTRADA,
      new Date(ENTRADA.getTime() + 30 * DIA),
    ],
  );
  return { identificador, usuariaId, sesionId: sesiones[0]?.id };
}

const pasar = (ms: number) => {
  ahora = new Date(ahora.getTime() + ms);
};

const preguntar = (identificador: string) =>
  request(aplicacion.getHttpServer())
    .get('/api/quien')
    .set('Cookie', `__Host-sesion=${identificador}`);

async function leerUltimoUso(sesionId: string | undefined) {
  const { rows } = await base.query<{ ultimo_uso_en: Date }>(
    'SELECT ultimo_uso_en FROM sesiones WHERE id = $1',
    [sesionId],
  );
  return rows[0]?.ultimo_uso_en;
}

it('cada sesión abre solo lo de su usuaria', async () => {
  const una = await abrirSesion();
  const otra = await abrirSesion();

  expect((await preguntar(una.identificador)).body).toEqual({ usuariaId: una.usuariaId });
  expect((await preguntar(otra.identificador)).body).toEqual({ usuariaId: otra.usuariaId });
});

it('una sesión inventada, o el hash de una de verdad, responde 401', async () => {
  const { identificador } = await abrirSesion();
  const hash = createHash('sha256').update(identificador).digest('hex');

  expect((await preguntar(randomBytes(32).toString('base64url'))).status).toBe(401);
  expect((await preguntar(hash)).status).toBe(401);
});

it('una sesión cerrada cae en la siguiente petición', async () => {
  const { identificador, sesionId } = await abrirSesion();
  expect((await preguntar(identificador)).status).toBe(200);

  await base.query('DELETE FROM sesiones WHERE id = $1', [sesionId]);

  expect((await preguntar(identificador)).status).toBe(401);
});

it('caduca a los 7 días sin uso, no antes', async () => {
  const { identificador } = await abrirSesion();
  const { identificador: sinTocar } = await abrirSesion();

  pasar(7 * DIA - 1);
  expect((await preguntar(identificador)).status).toBe(200);
  pasar(1);
  const { status, body } = await preguntar(sinTocar);
  expect([status, body.codigo]).toEqual([401, 'SIN_SESION']);
  expect((await preguntar(identificador)).status).toBe(200);
});

it('caduca a los 30 días aunque se use a diario', async () => {
  const { identificador } = await abrirSesion();

  for (let dia = 1; dia < 30; dia += 1) {
    pasar(DIA);
    expect((await preguntar(identificador)).status).toBe(200);
  }
  pasar(DIA - 1);
  expect((await preguntar(identificador)).status).toBe(200);
  pasar(1);
  expect((await preguntar(identificador)).status).toBe(401);
});

it('el último uso se apunta cada 5 minutos como mucho', async () => {
  const { identificador, sesionId } = await abrirSesion();

  pasar(5 * MINUTO - 1);
  await preguntar(identificador);
  expect(await leerUltimoUso(sesionId)).toEqual(ENTRADA);
  pasar(1);
  await preguntar(identificador);
  expect(await leerUltimoUso(sesionId)).toEqual(ahora);
});
