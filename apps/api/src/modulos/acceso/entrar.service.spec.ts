import type { NestExpressApplication } from '@nestjs/platform-express';
import { hash } from 'argon2';
import request from 'supertest';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { BaseEnMemoria } from '../../../pruebas/apoyo/base-en-memoria.js';
import { crearAplicacion, ORIGEN } from '../../../pruebas/apoyo/crear-aplicacion.js';
import { anadirClave, crearLlavero } from '../../../pruebas/apoyo/llavero.js';
import { CONTRASENA, crearUsuaria } from '../../../pruebas/fabricas/usuaria.js';
import { firmarConPimienta } from '../../infraestructura/cifrado/firmar.js';
import { ContrasenasService } from './contrasenas.service.js';

const MALA = 'cinco patos en bicicleta';
const pimientas = crearLlavero(1);

let aplicacion: NestExpressApplication;
let base: BaseEnMemoria;
let ahora: Date;
let correo: string;

beforeEach(async () => {
  ahora = new Date('2026-12-01T10:00:00Z');
  base = new BaseEnMemoria();
  await abrir(pimientas);
  ({ correo } = await crearUsuaria(aplicacion));
});

afterEach(async () => {
  vi.restoreAllMocks();
  await aplicacion.close();
});

async function abrir(PIMIENTAS: typeof pimientas) {
  ({ aplicacion } = await crearAplicacion({
    entorno: { PIMIENTAS },
    ahora: () => ahora,
    prisma: base,
  }));
}

const entrar = (contrasena: string, quien = correo) =>
  request(aplicacion.getHttpServer())
    .post('/api/acceso/entrar')
    .set('Origin', ORIGEN)
    .send({ correo: quien, contrasena });

const leerFallos = () =>
  Object.fromEntries(base.intentoDeAcceso.filas.map(({ tipo, fallos }) => [tipo, fallos]));

it('con la contraseña correcta pide el código, sin contar un fallo', async () => {
  const respuesta = await entrar(CONTRASENA);

  expect(respuesta.status).toBe(200);
  expect(respuesta.body).toEqual({ siguiente: 'codigo' });
  expect(respuesta.headers['set-cookie']).toEqual([expect.stringMatching(/^__Host-paso=/)]);
  expect(leerFallos()).toEqual({ ip: 0, cuenta_origen: 0, cuenta: 0 });
});

it('acertar la contraseña no borra los fallos anteriores', async () => {
  await entrar(MALA);
  await entrar(CONTRASENA);

  expect(leerFallos()).toEqual({ ip: 1, cuenta_origen: 1, cuenta: 1, aviso_de_fallos: 1 });
});

it('una contraseña mala y un correo que no existe responden lo mismo', async () => {
  const mala = await entrar(MALA);
  const inexistente = await entrar(MALA, 'nadie@ejemplo.test');

  for (const { status, body } of [mala, inexistente]) {
    expect(status).toBe(401);
    expect(body).toEqual({
      codigo: 'CREDENCIALES_NO_VALIDAS',
      mensaje: 'El correo o la contraseña no coinciden. Revísalos y vuelve a probar.',
      peticionId: expect.any(String),
    });
  }
  expect(base.auditoria.filas).toMatchObject([
    { usuariaId: base.usuaria.filas[0]?.['id'], accion: 'entrar', resultado: 'fallido' },
    { usuariaId: null, accion: 'entrar', resultado: 'fallido' },
  ]);
});

it('el sexto intento dice cuánto hay que esperar, y después deja probar', async () => {
  for (let i = 0; i < 5; i += 1) expect((await entrar(MALA)).status).toBe(401);

  const respuesta = await entrar(CONTRASENA);
  expect(respuesta.status).toBe(429);
  expect(respuesta.body).toMatchObject({ codigo: 'DEMASIADOS_INTENTOS', esperaEnSegundos: 30 });
  expect(respuesta.headers['retry-after']).toBe('30');

  ahora = new Date(ahora.getTime() + 30_000);
  expect((await entrar(CONTRASENA)).status).toBe(200);
});

it('un fallo del servidor no cuenta como intento', async () => {
  vi.spyOn(aplicacion.get(ContrasenasService), 'comprobar').mockRejectedValue(new Error('roto'));

  expect((await entrar(CONTRASENA)).status).toBe(500);
  expect(leerFallos()).toEqual({ ip: 0, cuenta_origen: 0, cuenta: 0 });
});

it('un hash con parámetros antiguos se renueva al entrar', async () => {
  const usuaria = base.usuaria.filas[0] ?? {};
  const vigente = String(usuaria['contrasenaHash']);
  expect(vigente).toMatch(/^\$argon2id\$v=19\$m=65536,t=3,p=1\$/);
  usuaria['contrasenaHash'] = await hash(firmarConPimienta('contrasena', CONTRASENA, pimientas), {
    memoryCost: 19_456,
    timeCost: 2,
    parallelism: 1,
  });

  await entrar(CONTRASENA);

  expect(usuaria['contrasenaHash']).toMatch(/^\$argon2id\$v=19\$m=65536,t=3,p=1\$/);
  expect((await entrar(CONTRASENA)).status).toBe(200);
});

it('al cambiar la pimienta se sigue entrando, y el hash pasa a la nueva', async () => {
  await aplicacion.close();
  await abrir(anadirClave(pimientas, 2));

  expect((await entrar(CONTRASENA)).status).toBe(200);
  expect(base.usuaria.filas[0]).toMatchObject({ pimientaVersion: 2 });
  expect((await entrar(CONTRASENA)).status).toBe(200);
});

async function alRenovarElHash(mientras: () => Promise<unknown>): Promise<void> {
  await aplicacion.close();
  await abrir(anadirClave(pimientas, 2));
  const contrasenas = aplicacion.get(ContrasenasService, { strict: false });
  const crear = contrasenas.crear.bind(contrasenas);
  vi.spyOn(contrasenas, 'crear').mockImplementationOnce(async (...argumentos) => {
    await mientras();
    return crear(...argumentos);
  });
}

it('si dos entradas renuevan el hash a la vez, entran las dos', async () => {
  await alRenovarElHash(async () => expect((await entrar(CONTRASENA)).status).toBe(200));

  expect((await entrar(CONTRASENA)).status).toBe(200);
});

it('si la contraseña cambia mientras se renueva el hash, la antigua ya no entra', async () => {
  await alRenovarElHash(async () => {
    const otra = await hash(firmarConPimienta('contrasena', MALA, pimientas));
    Object.assign(base.usuaria.filas[0] ?? {}, { contrasenaHash: otra });
  });

  expect((await entrar(CONTRASENA)).status).toBe(401);
  expect(base.accesoPendiente.filas).toEqual([]);
});

it('si la contraseña cambia después de comprobarla, tampoco', async () => {
  vi.spyOn(
    aplicacion.get(ContrasenasService, { strict: false }),
    'comprobar',
  ).mockImplementationOnce(async () => {
    Object.assign(base.usuaria.filas[0] ?? {}, { contrasenaHash: 'otra' });
    return true;
  });

  expect((await entrar(CONTRASENA)).status).toBe(401);
  expect(base.accesoPendiente.filas).toEqual([]);
});
