import { Controller, Get, HttpCode, HttpStatus, Post, SerializeOptions } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { afterEach, expect, it } from 'vitest';
import { z } from 'zod';

import { Publica } from './comun/decoradores/publica.js';
import { UsuariaActual } from './comun/decoradores/usuaria-actual.js';
import {
  PETICIONES_ESTRICTAS_POR_MINUTO,
  PETICIONES_POR_MINUTO,
} from './comun/guards/limite-de-peticiones.js';
import { type Paso, PasoActual } from './modulos/acceso/decoradores/paso.js';
import { SesionAbierta, type SesionReconocida } from './modulos/acceso/decoradores/sesion.js';
import { crearAplicacion, ORIGEN } from '../pruebas/apoyo/crear-aplicacion.js';
import { listarRutas } from '../pruebas/apoyo/rutas.js';

const CODIGO_SIN_PERMISO = {
  ninguno: 'SIN_SESION',
  codigo: 'PASO_CADUCADO',
  alta: 'ALTA_CADUCADA',
};
const RUTAS_CON_PASO = [
  'POST /acceso/codigo',
  'POST /acceso/alta/contrasena',
  'POST /acceso/alta/terminar',
];
const RUTAS_PUBLICAS = [
  'POST /acceso/entrar',
  'POST /acceso/alta/abrir',
  'POST /acceso/contrasena/olvidada',
  'POST /acceso/contrasena/comprobar-enlace',
  'POST /acceso/contrasena/restablecer',
  'GET /servicio/estado',
];
const RUTAS_CON_LIMITE_ESTRICTO = [
  'POST /acceso/entrar',
  'POST /acceso/alta/abrir',
  'POST /acceso/alta/contrasena',
  'POST /acceso/contrasena/olvidada',
  'POST /acceso/contrasena/comprobar-enlace',
  'POST /acceso/contrasena/restablecer',
];
const LIMITES_POR_HORA = {
  'PUT /acceso/contrasena': 10,
  'POST /acceso/segundo-factor': 10,
  'POST /acceso/segundo-factor/confirmar': 10,
  'POST /acceso/codigos-recuperacion': 5,
};
const RUTAS_QUE_EXIGEN_IDENTIFICARSE = [
  'PUT /acceso/contrasena',
  'POST /acceso/segundo-factor',
  'POST /acceso/segundo-factor/confirmar',
  'POST /acceso/codigos-recuperacion',
];

@Controller('puertas')
class ControladorDePuertas {
  @Get()
  @HttpCode(HttpStatus.NO_CONTENT)
  cerrada(): void {}

  @Publica()
  @Post()
  @HttpCode(HttpStatus.NO_CONTENT)
  publica(): void {}

  @Publica()
  @Get('sin-usuaria')
  @SerializeOptions({ schema: z.string() })
  sinUsuaria(@UsuariaActual() usuariaId: string) {
    return usuariaId;
  }

  @Publica()
  @Get('sin-sesion')
  @SerializeOptions({ schema: z.string() })
  sinSesion(@SesionAbierta() { id }: SesionReconocida) {
    return id;
  }

  @Publica()
  @Get('sin-paso')
  @SerializeOptions({ schema: z.string() })
  sinPaso(@PasoActual() { id }: Paso) {
    return id;
  }
}

let aplicacion: NestExpressApplication;

afterEach(() => aplicacion.close());

async function abrir(proxies: string[] = []) {
  ({ aplicacion } = await crearAplicacion({
    controladores: [ControladorDePuertas],
    entorno: { PROXIES_DE_CONFIANZA: proxies },
  }));
  return request(aplicacion.getHttpServer());
}

it('solo son públicas las rutas de la lista permitida', async () => {
  ({ aplicacion } = await crearAplicacion());

  const publicas = listarRutas(aplicacion).filter(({ esPublica }) => esPublica);

  expect(publicas.map(({ nombre }) => nombre)).toEqual(RUTAS_PUBLICAS);
});

it('solo aceptan el paso intermedio las rutas previstas', async () => {
  ({ aplicacion } = await crearAplicacion());

  const conPaso = listarRutas(aplicacion).filter(({ paso }) => paso);

  expect(conPaso.map(({ nombre }) => nombre)).toEqual(RUTAS_CON_PASO);
});

it('los cambios sensibles exigen identificarse de nuevo', async () => {
  ({ aplicacion } = await crearAplicacion());

  const sensibles = listarRutas(aplicacion).filter(({ exigeIdentificarse }) => exigeIdentificarse);

  expect(sensibles.map(({ nombre }) => nombre)).toEqual(RUTAS_QUE_EXIGEN_IDENTIFICARSE);
});

it('cada ruta tiene el límite de peticiones previsto', async () => {
  ({ aplicacion } = await crearAplicacion());
  const rutas = listarRutas(aplicacion);

  const estrictas = rutas.filter(({ tieneLimiteEstricto }) => tieneLimiteEstricto);
  const porHora = rutas.flatMap(({ nombre, limitePorHora }) =>
    limitePorHora ? [[nombre, limitePorHora]] : [],
  );

  expect(estrictas.map(({ nombre }) => nombre)).toEqual(RUTAS_CON_LIMITE_ESTRICTO);
  expect(Object.fromEntries(porHora)).toEqual(LIMITES_POR_HORA);
});

it('todas las demás responden 401 sin sesión', async () => {
  const api = await abrir();
  const cerradas = listarRutas(aplicacion).filter(({ esPublica }) => !esPublica);

  expect(cerradas.map(({ nombre }) => nombre)).toContain('GET /puertas');
  for (const { nombre, metodo, direccion, paso } of cerradas) {
    const { status, body } = await api[metodo](`/api${direccion}`).set('Origin', ORIGEN);
    expect({ nombre, status, codigo: body.codigo }).toEqual({
      nombre,
      status: 401,
      codigo: CODIGO_SIN_PERMISO[paso ?? 'ninguno'],
    });
  }
});

it.each(['__Host-sesion=', 'otra=abc'])('la cookie «%s» no llega a la base', async (cookie) => {
  const api = await abrir();

  expect((await api.get('/api/puertas').set('Cookie', cookie)).status).toBe(401);
});

it('si la base no responde, no se abre: falla sin contar nada', async () => {
  const api = await abrir();

  const respuesta = await api.get('/api/puertas').set('Cookie', '__Host-sesion=inventada');

  expect(respuesta.status).toBe(500);
  expect(respuesta.body.codigo).toBe('ERROR_INTERNO');
});

it.each(['sin-usuaria', 'sin-sesion', 'sin-paso'])(
  'una ruta pública que pide lo que no exige falla en vez de inventarlo: %s',
  async (ruta) => {
    const api = await abrir();

    expect((await api.get(`/api/puertas/${ruta}`)).status).toBe(500);
  },
);

it.each([
  ['el propio', ORIGEN, 204],
  ['ausente', undefined, 403],
  ['ajeno', 'https://malo.test', 403],
  ['nulo', 'null', 403],
  ['que solo empieza igual', `${ORIGEN}.malo.test`, 403],
  ['con otro protocolo', 'http://oficina.test', 403],
])('modificar algo con un origen %s', async (_caso, origen, estado) => {
  const api = await abrir();
  const peticion = api.post('/api/puertas');

  const respuesta = await (origen ? peticion.set('Origin', origen) : peticion);

  expect(respuesta.status).toBe(estado);
});

it.each(['/api/servicio/estado', '/api/no-existe'])(
  'las cabeceras de seguridad van también en %s',
  async (ruta) => {
    const { headers } = await (await abrir()).get(ruta);

    expect(headers).toMatchObject({
      'cache-control': 'no-store',
      'x-robots-tag': 'noindex, nofollow',
      'content-security-policy': "default-src 'none';frame-ancestors 'none'",
      'referrer-policy': 'no-referrer',
      'x-content-type-options': 'nosniff',
    });
    expect(headers['strict-transport-security']).toMatch(/^max-age=31536000/);
    expect(headers).not.toHaveProperty('x-powered-by');
    expect(headers).not.toHaveProperty('access-control-allow-origin');
  },
);

async function gastarElLimite(api: Awaited<ReturnType<typeof abrir>>, ip: string) {
  for (let i = 0; i < PETICIONES_POR_MINUTO; i += 1) {
    await api.get('/api/servicio/estado').set('X-Forwarded-For', ip);
  }
}

it('pasado el límite responde 429, y cuenta igual en todas las rutas', async () => {
  const api = await abrir();
  await gastarElLimite(api, '203.0.113.1');

  const respuesta = await api.get('/api/puertas');

  expect(respuesta.status).toBe(429);
  expect(respuesta.body.codigo).toBe('DEMASIADAS_PETICIONES');
  expect(Number(respuesta.headers['retry-after'])).toBeGreaterThan(0);
});

it('entrar tiene un límite más corto, que no gastan las demás rutas', async () => {
  const api = await abrir();
  const entrar = () => api.post('/api/acceso/entrar').set('Origin', ORIGEN).send({});
  for (let i = 0; i < PETICIONES_ESTRICTAS_POR_MINUTO; i += 1) {
    await api.get('/api/servicio/estado');
  }
  for (let i = 0; i < PETICIONES_ESTRICTAS_POR_MINUTO; i += 1) {
    expect((await entrar()).status).toBe(400);
  }

  expect((await entrar()).status).toBe(429);
  expect((await api.get('/api/servicio/estado')).status).toBe(200);
});

it('las peticiones de otra web se rechazan sin gastar ningún límite', async () => {
  const api = await abrir();
  for (let i = 0; i < PETICIONES_POR_MINUTO; i += 1) {
    const ajena = api.post('/api/acceso/entrar').set('Origin', 'https://malo.test');
    expect((await ajena.send({})).status).toBe(403);
  }

  expect((await api.post('/api/acceso/entrar').set('Origin', ORIGEN).send({})).status).toBe(400);
});

it('quien llama no puede cambiar de IP para saltarse el límite', async () => {
  const api = await abrir();
  await gastarElLimite(api, '203.0.113.1');

  const respuesta = await api.get('/api/servicio/estado').set('X-Forwarded-For', '203.0.113.2');

  expect(respuesta.status).toBe(429);
});

it('detrás de un servidor de confianza cuenta cada IP, y en IPv6 el bloque /64', async () => {
  const api = await abrir(['127.0.0.1', '::1', '::ffff:127.0.0.1']);
  await gastarElLimite(api, '2001:db8:0:1::1');
  const pedirDesde = async (ip: string) =>
    (await api.get('/api/servicio/estado').set('X-Forwarded-For', ip)).status;

  expect(await pedirDesde('2001:db8:0:1:ffff::9')).toBe(429);
  expect(await pedirDesde('2001:db8:0:2::1')).toBe(200);
});
