import { setTimeout as esperar } from 'node:timers/promises';

import type { Response } from 'supertest';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { ContrasenasFiltradasService } from '../../src/infraestructura/contrasenas-filtradas/contrasenas-filtradas.service.js';
import { ContrasenasService } from '../../src/modulos/acceso/contrasenas.service.js';
import { RecuperacionService } from '../../src/modulos/acceso/recuperacion.service.js';
import { crearTotp } from '../../src/modulos/acceso/reglas/totp.js';
import { SegundoFactorService } from '../../src/modulos/acceso/segundo-factor.service.js';
import { SesionesService } from '../../src/modulos/acceso/sesiones.service.js';
import { prepararApiConBase } from '../apoyo/api-con-base.js';
import type { Navegador } from '../apoyo/navegador.js';
import { crearEnlace } from '../fabricas/enlace.js';
import { codigoDe, CONTRASENA } from '../fabricas/usuaria.js';

const NUEVA = 'siete barcos de papel';
const MEDIO_MINUTO = 30_000;
const MS_PARA_COLARSE = 1000;

const api = prepararApiConBase();

beforeEach(() => {
  vi.spyOn(
    api.aplicacion.get(ContrasenasFiltradasService, { strict: false }),
    'estaFiltrada',
  ).mockResolvedValue(false);
});

afterEach(() => vi.restoreAllMocks());

const datos = () => ({ correo: api.usuaria.correo, contrasena: CONTRASENA });
const cambiar = (navegador: Navegador) => navegador.cambiar('/contrasena', { contrasena: NUEVA });

function colarAntesDeAbrirSesion(lanzar: () => Promise<Response>) {
  const sesiones = api.aplicacion.get(SesionesService, { strict: false });
  const abrir = sesiones.abrir.bind(sesiones);
  const colada: { respuesta?: Promise<Response> } = {};
  vi.spyOn(sesiones, 'abrir').mockImplementationOnce(async (...argumentos) => {
    colada.respuesta = lanzar();
    await Promise.race([colada.respuesta, esperar(MS_PARA_COLARSE)]);
    return abrir(...argumentos);
  });
  return colada;
}

it('cambiar la contraseña mientras entra un dispositivo de confianza no deja viva su sesión', async () => {
  const intruso = await api.entrarDelTodo({ confiar: true });
  const ella = await api.entrarOtraVez();
  const colada = colarAntesDeAbrirSesion(() => cambiar(ella));

  await intruso.enviar('/entrar', datos());

  expect((await colada.respuesta)?.status).toBe(204);
  expect((await intruso.leer('/sesion')).status).toBe(401);
  expect(await api.contar('sesiones')).toBe(1);
});

it('tampoco la de quien entra con un código de recuperación', async () => {
  const ella = await api.entrarDelTodo();
  const [codigo] = (await ella.enviar('/codigos-recuperacion')).body.codigos;
  const intruso = api.navegador();
  await intruso.enviar('/entrar', datos());
  const colada = colarAntesDeAbrirSesion(() => cambiar(ella));

  await intruso.enviar('/codigo', { codigo, confiar: true });

  expect((await colada.respuesta)?.status).toBe(204);
  expect((await intruso.leer('/sesion')).status).toBe(401);
  expect(await api.contar('dispositivos_confianza')).toBe(0);
});

it('rehacer el alta mientras alguien entra con lo antiguo tampoco la deja viva', async () => {
  const secreto = await crearEnlace(api.aplicacion, api.usuaria.id, 'alta');
  const ella = api.navegador();
  await ella.enviar('/alta/abrir', { secreto });
  const { body } = await ella.enviar('/alta/contrasena', { contrasena: NUEVA });
  const codigo = crearTotp(body.secreto).generate({ timestamp: api.ahora.getTime() });
  const intruso = api.navegador();
  await intruso.enviar('/entrar', datos());
  const colada = colarAntesDeAbrirSesion(() => ella.enviar('/alta/terminar', { codigo }));

  await intruso.enviar('/codigo', { codigo: codigoDe(api.usuaria, api.ahora), confiar: false });

  expect((await colada.respuesta)?.status).toBe(200);
  expect((await intruso.leer('/sesion')).status).toBe(401);
});

it('la contraseña antigua no deja un paso creado después de cambiarla', async () => {
  const ella = await api.entrarDelTodo();
  const contrasenas = api.aplicacion.get(ContrasenasService, { strict: false });
  const comprobar = contrasenas.comprobar.bind(contrasenas);
  vi.spyOn(contrasenas, 'comprobar').mockImplementationOnce(async (...argumentos) => {
    const esBuena = await comprobar(...argumentos);
    expect((await cambiar(ella)).status).toBe(204);
    return esBuena;
  });
  const intruso = api.navegador();
  const respuesta = await intruso.enviar('/entrar', datos());
  api.pasar(MEDIO_MINUTO);

  expect(respuesta.body.codigo).toBe('CREDENCIALES_NO_VALIDAS');
  const codigo = codigoDe(api.usuaria, api.ahora);
  expect((await intruso.enviar('/codigo', { codigo, confiar: false })).status).toBe(401);
  expect(await api.contar('accesos_pendientes')).toBe(0);
});

it('una sesión que se cierra mientras pide códigos de recuperación no los recibe', async () => {
  const intruso = await api.entrarDelTodo();
  const ella = await api.entrarOtraVez();
  const [codigo] = (await ella.enviar('/codigos-recuperacion')).body.codigos;
  const recuperacion = api.aplicacion.get(RecuperacionService, { strict: false });
  const crearNuevos = recuperacion.crearNuevos.bind(recuperacion);
  vi.spyOn(recuperacion, 'crearNuevos').mockImplementationOnce(async (...argumentos) => {
    expect((await cambiar(ella)).status).toBe(204);
    return crearNuevos(...argumentos);
  });

  const respuesta = await intruso.enviar('/codigos-recuperacion');

  expect(respuesta.body.codigo).toBe('SESION_CERRADA');
  const entrando = api.navegador();
  await entrando.enviar('/entrar', { ...datos(), contrasena: NUEVA });
  expect((await entrando.enviar('/codigo', { codigo, confiar: false })).status).toBe(204);
});

it('restablecer mientras alguien entra con el mismo código no bloquea a ninguno de los dos', async () => {
  const [codigo] = (await (await api.entrarDelTodo()).enviar('/codigos-recuperacion')).body.codigos;
  const secreto = await crearEnlace(api.aplicacion, api.usuaria.id, 'recuperar_contrasena');
  const intruso = api.navegador();
  await intruso.enviar('/entrar', datos());
  const segundoFactor = api.aplicacion.get(SegundoFactorService, { strict: false });
  const gastar = segundoFactor.gastar.bind(segundoFactor);
  let entrando: Promise<Response> | undefined;
  vi.spyOn(segundoFactor, 'gastar').mockImplementationOnce(async (...argumentos) => {
    const medio = await gastar(...argumentos);
    entrando = intruso.enviar('/codigo', { codigo, confiar: false });
    await Promise.race([entrando, esperar(MS_PARA_COLARSE)]);
    return medio;
  });

  const nueva = { secreto, codigo, contrasena: NUEVA };
  expect((await api.navegador().enviar('/contrasena/restablecer', nueva)).status).toBe(204);

  expect((await entrando)?.status).toBe(401);
  expect(await api.contar('sesiones')).toBe(0);
});
