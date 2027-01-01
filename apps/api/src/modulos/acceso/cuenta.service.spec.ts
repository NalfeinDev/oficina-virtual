import { randomUUID } from 'node:crypto';

import { Logger } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { BaseEnMemoria } from '../../../pruebas/apoyo/base-en-memoria.js';
import { BuzonDePruebas } from '../../../pruebas/apoyo/buzon-de-pruebas.js';
import { crearAplicacion } from '../../../pruebas/apoyo/crear-aplicacion.js';
import { Navegador } from '../../../pruebas/apoyo/navegador.js';
import {
  codigoDe,
  CONTRASENA,
  crearUsuaria,
  otroCodigo,
  type UsuariaDePruebas,
} from '../../../pruebas/fabricas/usuaria.js';
import { ContrasenasFiltradasService } from '../../infraestructura/contrasenas-filtradas/contrasenas-filtradas.service.js';
import { EnviosService } from '../../infraestructura/correo-saliente/envios.service.js';
import { crearTotp } from './reglas/totp.js';
import { SesionesRepository } from './sesiones.repository.js';

vi.mock('node:timers/promises', () => ({ setTimeout: () => Promise.resolve() }));

const NUEVA = 'siete barcos de papel';
const MINUTO = 60_000;
const ENLACE = /restablecer#([\w-]{43})/;

let aplicacion: NestExpressApplication;
let base: BaseEnMemoria;
let buzon: BuzonDePruebas;
let ahora: Date;
let vera: UsuariaDePruebas;
let navegador: Navegador;

beforeEach(async () => {
  Logger.overrideLogger(false);
  ahora = new Date('2026-12-01T10:00:00Z');
  base = new BaseEnMemoria();
  buzon = new BuzonDePruebas();
  ({ aplicacion } = await crearAplicacion({ ahora: () => ahora, prisma: base, correo: buzon }));
  vi.spyOn(aplicacion.get(ContrasenasFiltradasService), 'estaFiltrada').mockResolvedValue(false);
  vera = await crearUsuaria(aplicacion);
  navegador = new Navegador(aplicacion);
});

afterEach(async () => {
  vi.restoreAllMocks();
  await aplicacion.close();
});

const pasar = (ms: number) => {
  ahora = new Date(ahora.getTime() + ms);
};

async function entrar(codigo = codigoDe(vera, ahora), confiar = false) {
  await navegador.enviar('/entrar', { correo: vera.correo, contrasena: CONTRASENA });
  return navegador.enviar('/codigo', { codigo, confiar });
}

async function leerAsuntos() {
  await aplicacion.get(EnviosService, { strict: false }).esperarATodos();
  return buzon.cartas.map(({ asunto }) => asunto);
}

async function recibirSecreto(): Promise<string> {
  await navegador.enviar('/contrasena/olvidada', { correo: vera.correo });
  await leerAsuntos();
  return ENLACE.exec(buzon.cartas.at(-1)?.texto ?? '')?.[1] ?? '';
}

const restablecer = (secreto: string, codigo = codigoDe(vera, ahora)) =>
  navegador.enviar('/contrasena/restablecer', { secreto, codigo, contrasena: NUEVA });

const identificar = (contrasena = CONTRASENA, codigo = codigoDe(vera, ahora)) =>
  navegador.enviar('/identificar-de-nuevo', { contrasena, codigo });

const pedirCodigos = () => navegador.enviar('/codigos-recuperacion');

const cambiarContrasena = (contrasena = NUEVA) => navegador.cambiar('/contrasena', { contrasena });

const generar = (secreto: string) => crearTotp(secreto).generate({ timestamp: ahora.getTime() });

it('quien olvida la contraseña recibe un enlace y, con su código, elige otra', async () => {
  const secreto = await recibirSecreto();

  expect((await restablecer(secreto)).status).toBe(204);

  expect(await leerAsuntos()).toEqual([
    'Elige una contraseña nueva',
    'La contraseña de tu oficina ha cambiado',
  ]);
  const datos = { correo: vera.correo, contrasena: NUEVA };
  expect((await navegador.enviar('/entrar', datos)).status).toBe(200);
});

it('restablecer con un código de recuperación avisa también de que se ha usado', async () => {
  await entrar();
  const [codigo] = (await navegador.enviar('/codigos-recuperacion')).body.codigos;

  expect((await restablecer(await recibirSecreto(), codigo)).status).toBe(204);

  expect(await leerAsuntos()).toContain('Se ha usado uno de tus códigos de recuperación');
});

it('un correo desconocido responde igual, sin enviar nada', async () => {
  const datos = { correo: 'nadie@ejemplo.test' };

  expect((await navegador.enviar('/contrasena/olvidada', datos)).status).toBe(204);

  expect(await leerAsuntos()).toEqual([]);
  expect(base.auditoria.filas).toMatchObject([{ usuariaId: null, resultado: 'fallido' }]);
});

it('la cuarta petición en una hora espera a que se cumpla', async () => {
  for (let i = 0; i < 3; i += 1) await recibirSecreto();

  const { status, body } = await navegador.enviar('/contrasena/olvidada', { correo: vera.correo });

  expect(status).toBe(429);
  expect(body.esperaEnSegundos).toBe(3600);
});

it('si el correo no sale ni al repetirlo, la respuesta no cambia y queda en la auditoría', async () => {
  const enviar = vi.spyOn(buzon, 'enviar').mockRejectedValue(new Error('sin conexión'));

  const { status } = await navegador.enviar('/contrasena/olvidada', { correo: vera.correo });

  expect(status).toBe(204);
  await leerAsuntos();
  expect(enviar).toHaveBeenCalledTimes(2);
  expect(base.auditoria.filas.map(({ resultado }) => resultado)).toEqual(['correcto', 'fallido']);
});

it('si sale a la segunda, llega y no se apunta ningún fallo', async () => {
  vi.spyOn(buzon, 'enviar').mockRejectedValueOnce(new Error('sin conexión'));

  expect((await restablecer(await recibirSecreto())).status).toBe(204);
  expect(base.auditoria.filas.map(({ resultado }) => resultado)).toEqual(['correcto', 'correcto']);
});

it('si no sale el aviso de contraseña cambiada, el cambio se mantiene', async () => {
  await entrar();
  vi.spyOn(buzon, 'enviar').mockRejectedValue(new Error('sin conexión'));

  expect((await cambiarContrasena()).status).toBe(204);

  await leerAsuntos();
  const datos = { correo: vera.correo, contrasena: NUEVA };
  expect((await navegador.enviar('/entrar', datos)).status).toBe(200);
});

it('restablecer se rechaza con un enlace inventado o un código malo, y al quinto se avisa', async () => {
  expect((await restablecer('inventado')).body.codigo).toBe('ENLACE_NO_VALIDO');
  const secreto = await recibirSecreto();
  for (let i = 0; i < 5; i += 1) {
    const respuesta = await restablecer(secreto, otroCodigo(codigoDe(vera, ahora)));
    expect(respuesta.body.codigo).toBe('CODIGO_NO_VALIDO');
  }

  expect(await leerAsuntos()).toContain('Varios intentos fallidos de entrar en tu oficina');
});

it('si el enlace se gasta mientras tanto, la contraseña no cambia', async () => {
  const secreto = await recibirSecreto();
  vi.spyOn(base.enlaceUnUso, 'updateMany').mockResolvedValue({ count: 0 });

  expect((await restablecer(secreto)).body.codigo).toBe('ENLACE_NO_VALIDO');
  expect((await entrar()).status).toBe(204);
});

it('cambiar la contraseña cierra las demás sesiones y cambia el identificador de esta', async () => {
  await entrar();
  const anterior = navegador.cookies['__Host-sesion'];
  await base.sesion.create({ data: { usuariaId: vera.id, identificadorHash: 'otra' } });

  expect((await cambiarContrasena()).status).toBe(204);

  expect(base.sesion.filas).toHaveLength(1);
  expect(navegador.cookies['__Host-sesion']).not.toBe(anterior);
  expect((await navegador.leer('/sesion')).status).toBe(200);
});

it('no deja poner la misma contraseña', async () => {
  await entrar();

  const { body } = await navegador.cambiar('/contrasena', { contrasena: CONTRASENA });

  expect(body.campos).toEqual({ contrasena: ['Es la misma que ya tienes. Elige otra.'] });
});

it('si otra petición la cambia antes, o cierra esta sesión, no se guarda', async () => {
  await entrar();
  const cambiarUsuaria = vi.spyOn(base.usuaria, 'updateMany').mockResolvedValueOnce({ count: 0 });
  expect((await cambiarContrasena()).body.codigo).toBe('SESION_CERRADA');
  cambiarUsuaria.mockRestore();

  vi.spyOn(base.sesion, 'updateMany').mockResolvedValueOnce({ count: 0 });
  expect((await cambiarContrasena()).body.codigo).toBe('SESION_CERRADA');
  expect(await leerAsuntos()).not.toContain('La contraseña de tu oficina ha cambiado');
});

it('pasados 5 minutos hay que identificarse, con contraseña y código', async () => {
  await entrar();
  pasar(5 * MINUTO);
  expect((await pedirCodigos()).body.codigo).toBe('HAY_QUE_IDENTIFICARSE');

  expect((await identificar(NUEVA)).body.codigo).toBe('IDENTIFICACION_NO_VALIDA');
  expect((await identificar(CONTRASENA, '000000')).body.codigo).toBe('IDENTIFICACION_NO_VALIDA');
  expect((await identificar()).status).toBe(204);
  expect((await pedirCodigos()).body.codigos).toHaveLength(10);
  expect(await leerAsuntos()).toContain('Tienes códigos de recuperación nuevos');
});

it('un código repetido se explica solo a quien sabe la contraseña', async () => {
  await entrar();

  expect((await identificar(NUEVA)).body.codigo).toBe('IDENTIFICACION_NO_VALIDA');
  expect((await identificar()).body.codigo).toBe('CODIGO_YA_USADO');
});

it('identificarse con un código de recuperación avisa, y cinco fallos también', async () => {
  await entrar();
  const [codigo] = (await navegador.enviar('/codigos-recuperacion')).body.codigos;
  expect((await identificar(CONTRASENA, codigo)).status).toBe(204);
  for (let i = 0; i < 5; i += 1) await identificar(NUEVA);

  const asuntos = await leerAsuntos();
  expect(asuntos).toContain('Se ha usado uno de tus códigos de recuperación');
  expect(asuntos).toContain('Varios intentos fallidos de entrar en tu oficina');
});

it('el móvil nuevo sustituye al anterior al confirmar su primer código', async () => {
  await entrar();
  const { body } = await navegador.enviar('/segundo-factor');
  const codigo = generar(body.secreto);

  const malo = await navegador.enviar('/segundo-factor/confirmar', { codigo: otroCodigo(codigo) });
  expect(malo.body.codigo).toBe('CODIGO_NO_VALIDO');
  const bueno = await navegador.enviar('/segundo-factor/confirmar', { codigo });
  expect(bueno.status).toBe(200);
  expect(bueno.body.codigos).toHaveLength(10);

  expect(await leerAsuntos()).toContain('El código del móvil de tu oficina ha cambiado');
  pasar(MINUTO);
  expect((await entrar()).status).toBe(401);
  expect((await entrar(generar(body.secreto))).status).toBe(204);
});

it('sin haber empezado, o si ya se ha confirmado, no hay cambio de móvil', async () => {
  await entrar();
  const confirmar = (codigo = '123456') =>
    navegador.enviar('/segundo-factor/confirmar', { codigo });
  expect((await confirmar()).body.codigo).toBe('CAMBIO_CADUCADO');

  const { body } = await navegador.enviar('/segundo-factor');
  vi.spyOn(base.accesoPendiente, 'deleteMany').mockResolvedValueOnce({ count: 0 });
  expect((await confirmar(generar(body.secreto))).body.codigo).toBe('CAMBIO_CADUCADO');

  for (const paso of base.accesoPendiente.filas) paso['totpCifrado'] = null;
  expect((await confirmar(generar(body.secreto))).body.codigo).toBe('CAMBIO_CADUCADO');
});

it('ve y cierra sus sesiones y sus dispositivos, y sale', async () => {
  await entrar(undefined, true);
  await base.sesion.create({
    data: {
      id: '0197c9a0-0000-7000-8000-000000000000',
      usuariaId: vera.id,
      dispositivo: 'Firefox en Linux',
      ciudad: 'Oviedo',
      region: 'Asturias',
      pais: 'ES',
      creadoEn: ahora,
      ultimoUsoEn: ahora,
      caducaEn: new Date(ahora.getTime() + MINUTO),
    },
  });
  const [este, otra] = (await navegador.leer('/accesos')).body.elementos;
  expect([este.esElActual, otra.esElActual]).toEqual([true, false]);
  expect((await navegador.leer(`/accesos/${otra.id}`)).body).toEqual(otra);
  expect((await navegador.leer('/sesiones')).body.elementos).toMatchObject([
    { id: este.id, sitio: null },
    { id: otra.id, sitio: otra.sesion.sitio },
  ]);
  expect([este.sesion.sitio, otra.sesion.sitio]).toEqual([
    null,
    'cerca de Oviedo, Asturias (aproximado)',
  ]);

  expect((await navegador.borrar(`/sesiones/${otra.id}`)).status).toBe(204);
  expect((await navegador.borrar(`/sesiones/${otra.id}`)).body.codigo).toBe('NO_ENCONTRADO');
  expect((await navegador.borrar('/sesiones')).status).toBe(204);
  const olvidar = () => navegador.borrar(`/dispositivos/${este.confianza.id}`);
  expect((await olvidar()).status).toBe(204);
  expect((await olvidar()).body.codigo).toBe('NO_ENCONTRADO');
  expect((await navegador.enviar('/salir')).status).toBe(204);
  expect(base.sesion.filas).toEqual([]);
});

it('cerrar otra sesión olvida su dispositivo, salvo que sea el que está usando', async () => {
  await entrar(undefined, true);
  const [suya] = base.dispositivoConfianza.filas;
  const ajeno = await base.dispositivoConfianza.create({
    data: { ...suya, id: randomUUID(), nombre: 'Firefox en Linux' },
  });
  const crearOtra = (id: string, dispositivoId: unknown) =>
    base.sesion.create({
      data: { ...base.sesion.filas[0], id, identificadorHash: id, dispositivoId },
    });
  const [vieja, lejana, vecina] = [1, 2, 3].map((n) => `0197c9a0-0000-7000-8000-00000000000${n}`);
  await crearOtra(String(vieja), suya?.['id']);
  await crearOtra(String(lejana), ajeno['id']);
  await crearOtra(String(vecina), ajeno['id']);
  const abiertas = (await navegador.leer('/accesos')).body.elementos;
  expect(
    abiertas.map(({ esDeEsteDispositivo, otrasDelDispositivo }: Record<string, unknown>) => [
      esDeEsteDispositivo,
      otrasDelDispositivo,
    ]),
  ).toEqual([
    [true, 1],
    [true, 1],
    [false, 1],
    [false, 1],
  ]);

  const porSeparado = (await navegador.leer('/sesiones')).body.elementos;
  expect(porSeparado).toMatchObject(
    abiertas.map(({ id, otrasDelDispositivo }: Record<string, unknown>) => ({
      id,
      otrasDelDispositivo,
    })),
  );
  expect((await navegador.leer('/dispositivos')).body.elementos).toMatchObject([
    { esEste: true, otrasSesiones: 1 },
    { esEste: false, otrasSesiones: 2 },
  ]);

  await navegador.borrar(`/sesiones/${vieja}`);
  expect(base.dispositivoConfianza.filas).toHaveLength(2);
  await navegador.borrar(`/sesiones/${lejana}`);

  expect(base.dispositivoConfianza.filas).toEqual([suya]);
  expect(base.sesion.filas).toHaveLength(1);
});

it('las listas por separado siguen diciendo cuál es la suya', async () => {
  await entrar(undefined, true);

  const [sesion] = (await navegador.leer('/sesiones')).body.elementos;
  const [dispositivo] = (await navegador.leer('/dispositivos')).body.elementos;

  expect(sesion).toMatchObject({ esLaActual: true, sitio: null, otrasDelDispositivo: 0 });
  expect(dispositivo).toMatchObject({ esEste: true, otrasSesiones: 0 });
});

it('un dispositivo de confianza sin sesión sale sin abrir, y se puede leer solo', async () => {
  await entrar();
  const cerrado = await base.dispositivoConfianza.create({
    data: {
      usuariaId: vera.id,
      nombre: 'Firefox en Linux',
      caducaEn: new Date(ahora.getTime() + MINUTO),
    },
  });

  const [, sinAbrir] = (await navegador.leer('/accesos')).body.elementos;

  expect(sinAbrir).toMatchObject({ id: cerrado['id'], sesion: null });
  expect((await navegador.leer('/accesos?pagina=2')).body.elementos).toEqual([]);
  expect((await navegador.leer(`/accesos/${sinAbrir.id}`)).body).toEqual(sinAbrir);
  pasar(MINUTO);
  expect((await navegador.leer(`/accesos/${sinAbrir.id}`)).body.codigo).toBe('NO_ENCONTRADO');
});

it('el dispositivo de una sesión abierta no se lee como si estuviera sin abrir', async () => {
  await entrar(undefined, true);
  const [{ confianza }] = (await navegador.leer('/accesos')).body.elementos;

  const { body } = await navegador.leer(`/accesos/${confianza.id}`);

  expect(body.codigo).toBe('NO_ENCONTRADO');
});

it('si su sesión se cierra mientras pide la lista, no le llega', async () => {
  await entrar();
  vi.spyOn(SesionesRepository.prototype, 'buscarVigente').mockResolvedValueOnce(null);

  expect((await navegador.leer('/accesos')).body.codigo).toBe('SESION_CERRADA');
});

it('si su sesión se cierra a la vez, no llega a cerrar las demás', async () => {
  await entrar();
  vi.spyOn(SesionesRepository.prototype, 'buscarDispositivo').mockResolvedValueOnce(null);

  expect((await navegador.borrar('/sesiones')).body.codigo).toBe('SESION_CERRADA');
});

it('al cerrar la propia sesión se quita su cookie', async () => {
  await entrar();
  const [{ id }] = (await navegador.leer('/accesos')).body.elementos;

  await navegador.borrar(`/sesiones/${id}`);

  expect(navegador.cookies['__Host-sesion']).toBe('');
});

it('crear códigos tiene un límite de cinco por hora', async () => {
  await entrar();
  for (let i = 0; i < 5; i += 1) {
    expect((await navegador.enviar('/codigos-recuperacion')).status).toBe(200);
  }

  expect((await navegador.enviar('/codigos-recuperacion')).body.codigo).toBe(
    'DEMASIADAS_PETICIONES',
  );
  expect((await navegador.enviar('/segundo-factor')).status).toBe(200);
});

it('si la sesión se cierra mientras pide códigos nuevos, los de antes no cambian', async () => {
  await entrar();
  await pedirCodigos();
  const antes = structuredClone(base.codigoRecuperacion.filas);
  vi.spyOn(aplicacion.get(SesionesRepository, { strict: false }), 'sigueAbierta').mockResolvedValue(
    false,
  );

  expect((await pedirCodigos()).body.codigo).toBe('SESION_CERRADA');
  expect(base.codigoRecuperacion.filas).toEqual(antes);
});
