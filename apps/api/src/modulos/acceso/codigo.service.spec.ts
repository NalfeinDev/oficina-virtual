import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { BaseEnMemoria } from '../../../pruebas/apoyo/base-en-memoria.js';
import { leerCookiesNuevas } from '../../../pruebas/apoyo/cookies.js';
import { BuzonDePruebas } from '../../../pruebas/apoyo/buzon-de-pruebas.js';
import { crearAplicacion, ORIGEN } from '../../../pruebas/apoyo/crear-aplicacion.js';
import {
  codigoDe,
  CONTRASENA,
  crearUsuaria,
  otroCodigo,
  type UsuariaDePruebas,
} from '../../../pruebas/fabricas/usuaria.js';
import { EnviosService } from '../../infraestructura/correo-saliente/envios.service.js';
import { PasosRepository } from './pasos.repository.js';
import { SesionesService } from './sesiones.service.js';

const MINUTO = 60_000;

let aplicacion: NestExpressApplication;
let base: BaseEnMemoria;
let buzon: BuzonDePruebas;
let ahora: Date;
let vera: UsuariaDePruebas;
let cookies: Record<string, string>;

beforeEach(async () => {
  ahora = new Date('2026-12-01T10:00:00Z');
  cookies = {};
  base = new BaseEnMemoria();
  buzon = new BuzonDePruebas();
  ({ aplicacion } = await crearAplicacion({ ahora: () => ahora, prisma: base, correo: buzon }));
  vera = await crearUsuaria(aplicacion);
});

afterEach(async () => {
  vi.restoreAllMocks();
  await aplicacion.close();
});

const escribirCookies = () =>
  Object.entries(cookies)
    .map(([nombre, valor]) => `${nombre}=${valor}`)
    .join('; ');

async function enviar(ruta: string, cuerpo: object) {
  const respuesta = await request(aplicacion.getHttpServer())
    .post(`/api/acceso/${ruta}`)
    .set('Origin', ORIGEN)
    .set('Cookie', escribirCookies())
    .send(cuerpo);
  cookies = { ...cookies, ...leerCookiesNuevas(respuesta) };
  return respuesta;
}

const entrar = (contrasena = CONTRASENA) => enviar('entrar', { correo: vera.correo, contrasena });
const escribirCodigo = (codigo = codigoDe(vera, ahora), confiar = false) =>
  enviar('codigo', { codigo, confiar });
const preguntar = () =>
  request(aplicacion.getHttpServer()).get('/api/acceso/sesion').set('Cookie', escribirCookies());
const pasar = (ms: number) => {
  ahora = new Date(ahora.getTime() + ms);
};

it('la contraseña y el código abren la sesión, y el paso intermedio desaparece', async () => {
  await entrar();
  expect((await preguntar()).status).toBe(401);

  expect((await escribirCodigo()).status).toBe(204);

  expect((await preguntar()).body).toEqual({
    nombre: 'Vera',
    correo: vera.correo,
    quedanCodigosDeRecuperacion: 0,
    estaIdentificada: true,
  });
  expect(cookies['__Host-paso']).toBe('');
  expect(base.accesoPendiente.filas).toEqual([]);
  expect(base.auditoria.filas).toMatchObject([{ accion: 'entrar', resultado: 'correcto' }]);
});

it('entrar del todo pone a cero los fallos de ese origen, pero no los de la IP ni los de la cuenta', async () => {
  await entrar('cinco patos en bicicleta');
  await entrar();
  await escribirCodigo();

  expect(base.intentoDeAcceso.filas).toMatchObject([
    { tipo: 'ip', fallos: 1 },
    { tipo: 'cuenta', fallos: 1 },
    { tipo: 'aviso_de_fallos', fallos: 0 },
  ]);
});

it('un código malo se rechaza, se cuenta y se audita', async () => {
  await entrar();

  const respuesta = await escribirCodigo(otroCodigo(codigoDe(vera, ahora)));

  expect(respuesta.status).toBe(401);
  expect(respuesta.body.codigo).toBe('CODIGO_NO_VALIDO');
  expect(base.accesoPendiente.filas).toMatchObject([{ fallos: 1 }]);
  expect(base.intentoDeAcceso.filas).toMatchObject([
    { tipo: 'ip', fallos: 1 },
    { tipo: 'cuenta_origen', fallos: 1 },
    { tipo: 'cuenta', fallos: 0 },
    { tipo: 'codigo_del_dia', fallos: 1 },
    { tipo: 'codigo_fallido', fallos: 1 },
  ]);
  expect(base.auditoria.filas).toMatchObject([{ accion: 'entrar', resultado: 'fallido' }]);
});

it('repetir el código que acaba de abrir otra sesión dice que ya se ha usado', async () => {
  await entrar();
  await escribirCodigo();
  cookies = {};
  await entrar();

  const respuesta = await escribirCodigo();

  expect(respuesta.status).toBe(401);
  expect(respuesta.body.codigo).toBe('CODIGO_YA_USADO');
});

it('tras cinco códigos malos con la contraseña buena, un solo aviso de que alguien la sabe', async () => {
  await entrar();
  const malo = otroCodigo(codigoDe(vera, ahora));
  for (let i = 0; i < 5; i += 1) await escribirCodigo(malo);
  await aplicacion.get(EnviosService, { strict: false }).esperarATodos();

  expect(buzon.cartas).toMatchObject([
    { para: vera.correo, asunto: 'Alguien sabe la contraseña de tu oficina' },
  ]);
});

it('a los 5 minutos hay que volver a la contraseña, y el paso viejo se borra', async () => {
  await entrar();
  pasar(5 * MINUTO);

  expect((await escribirCodigo()).body.codigo).toBe('PASO_CADUCADO');

  await entrar();
  expect(base.accesoPendiente.filas).toHaveLength(1);
});

it('un paso de otro tipo no sirve para el código', async () => {
  await entrar();
  for (const paso of base.accesoPendiente.filas) paso['tipo'] = 'cambio_totp';

  expect((await escribirCodigo()).body.codigo).toBe('PASO_CADUCADO');
});

it('si otra petición ya gastó el paso o el código, no se abre otra sesión', async () => {
  await entrar();
  const gastar = vi.spyOn(aplicacion.get(PasosRepository), 'gastar').mockResolvedValue(false);
  expect((await escribirCodigo()).body.codigo).toBe('PASO_CADUCADO');

  gastar.mockRestore();
  vi.spyOn(base.usuaria, 'updateMany').mockResolvedValue({ count: 0 });
  expect((await escribirCodigo()).body.codigo).toBe('CODIGO_NO_VALIDO');
  expect(base.sesion.filas).toEqual([]);
});

it('un fallo del servidor no gasta el código ni cuenta como intento', async () => {
  await entrar();
  const abrir = vi.spyOn(aplicacion.get(SesionesService), 'abrir');
  abrir.mockRejectedValueOnce(new Error('roto'));

  expect((await escribirCodigo()).status).toBe(500);
  expect(base.accesoPendiente.filas).toMatchObject([{ fallos: 0 }]);
  expect((await escribirCodigo()).status).toBe(204);
});

it('una cuenta sin segundo factor no puede terminar', async () => {
  await entrar();
  for (const usuaria of base.usuaria.filas) usuaria['totpCifrado'] = null;

  expect((await escribirCodigo('123456')).status).toBe(500);
});

it('un dispositivo de confianza entra con la contraseña y sin quedar identificado del todo', async () => {
  await entrar();
  await escribirCodigo(undefined, true);
  pasar(MINUTO);

  const respuesta = await entrar();

  expect(respuesta.body).toEqual({ siguiente: 'oficina' });
  expect((await preguntar()).status).toBe(200);
  expect(base.sesion.filas).toMatchObject([{ verificadaEn: null }]);
  expect(base.auditoria.filas.map(({ accion }) => accion)).toEqual([
    'confiar_en_dispositivo',
    'entrar',
    'entrar',
  ]);
});

it('volver a confiar en el mismo dispositivo no lo duplica', async () => {
  await entrar();
  await escribirCodigo(undefined, true);
  const { '__Host-dispositivo': primero } = cookies;
  pasar(31 * 24 * 60 * MINUTO);

  await entrar();
  await escribirCodigo(undefined, true);

  expect(cookies['__Host-dispositivo']).not.toBe(primero);
  expect(base.dispositivoConfianza.filas).toHaveLength(1);
});

it('si se olvida el dispositivo mientras entra, se pide el código', async () => {
  await entrar();
  await escribirCodigo(undefined, true);
  vi.spyOn(base.dispositivoConfianza, 'findUnique')
    .mockResolvedValueOnce({ id: 'dispositivo' })
    .mockResolvedValueOnce(null);

  expect((await entrar()).body).toEqual({ siguiente: 'codigo' });
});

async function entrarYContarCartas(): Promise<number> {
  await entrar();
  expect((await escribirCodigo()).status).toBe(204);
  pasar(MINUTO);
  await aplicacion.get(EnviosService, { strict: false }).esperarATodos();
  return buzon.cartas.length;
}

it('un navegador que ya ha entrado no vuelve a avisar, y sin su cookie sí', async () => {
  expect(await entrarYContarCartas()).toBe(1);
  expect(await entrarYContarCartas()).toBe(1);
  delete cookies['__Host-conocido'];
  expect(await entrarYContarCartas()).toBe(2);
});

it('al décimo código malo del día se dejan de aceptar, y se dice qué hacer', async () => {
  const codigos = [];
  for (let i = 0; i < 10; i += 1) {
    await entrar();
    codigos.push((await escribirCodigo(otroCodigo(codigoDe(vera, ahora)))).body.codigo);
    pasar(15 * MINUTO);
  }

  expect(codigos).toEqual([...Array(9).fill('CODIGO_NO_VALIDO'), 'HAY_QUE_CAMBIAR_LA_CONTRASENA']);
  const respuesta = await entrar();
  expect(respuesta.status).toBe(403);
  expect(respuesta.body.mensaje).toContain('«He olvidado la contraseña»');
});

it('un navegador donde ya ha entrado lleva su propio contador', async () => {
  await entrar();
  await escribirCodigo();
  pasar(MINUTO);
  await entrar('cinco patos en bicicleta');
  await entrar();

  const conFallos = base.intentoDeAcceso.filas.filter(({ fallos }) => fallos === 1);
  expect(conFallos).toMatchObject([{ tipo: 'conocido' }, { tipo: 'aviso_de_fallos' }]);
  expect((await escribirCodigo()).status).toBe(204);
});
