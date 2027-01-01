import type { NestExpressApplication } from '@nestjs/platform-express';
import { TOTP, URI } from 'otpauth';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { BaseEnMemoria } from '../../../pruebas/apoyo/base-en-memoria.js';
import { BuzonDePruebas } from '../../../pruebas/apoyo/buzon-de-pruebas.js';
import { crearAplicacion } from '../../../pruebas/apoyo/crear-aplicacion.js';
import { Navegador } from '../../../pruebas/apoyo/navegador.js';
import { crearEnlace } from '../../../pruebas/fabricas/enlace.js';
import { ContrasenasFiltradasService } from '../../infraestructura/contrasenas-filtradas/contrasenas-filtradas.service.js';
import { EnviosService } from '../../infraestructura/correo-saliente/envios.service.js';

const CONTRASENA = 'siete barcos de papel';
const MINUTO = 60_000;

let aplicacion: NestExpressApplication;
let base: BaseEnMemoria;
let ahora: Date;
let usuariaId: string;
let vera: Navegador;
let buzon: BuzonDePruebas;

beforeEach(async () => {
  ahora = new Date('2026-12-01T10:00:00Z');
  base = new BaseEnMemoria();
  buzon = new BuzonDePruebas();
  ({ aplicacion } = await crearAplicacion({ ahora: () => ahora, prisma: base, correo: buzon }));
  vi.spyOn(aplicacion.get(ContrasenasFiltradasService), 'estaFiltrada').mockResolvedValue(false);
  const { id } = await base.usuaria.create({
    data: { correo: 'vera@ejemplo.test', nombre: 'Vera' },
  });
  usuariaId = id;
  vera = new Navegador(aplicacion);
});

afterEach(async () => {
  vi.restoreAllMocks();
  await aplicacion.close();
});

const abrir = async () =>
  vera.enviar('/alta/abrir', { secreto: await crearEnlace(aplicacion, usuariaId) });

async function elegirContrasena(contrasena = CONTRASENA): Promise<string> {
  const { body } = await vera.enviar('/alta/contrasena', { contrasena });
  const totp = URI.parse(body.direccion);
  if (!(totp instanceof TOTP)) throw new Error('Se esperaba un TOTP');
  return totp.generate({ timestamp: ahora.getTime() });
}

async function leerAsuntos() {
  await aplicacion.get(EnviosService, { strict: false }).esperarATodos();
  return buzon.cartas.map(({ asunto }) => asunto);
}

it('del enlace a la oficina: datos, contraseña, código y 10 códigos de recuperación', async () => {
  expect((await abrir()).body).toEqual({ nombre: 'Vera', correo: 'vera@ejemplo.test' });
  const codigo = await elegirContrasena();

  const { status, body } = await vera.enviar('/alta/terminar', { codigo });

  expect(status).toBe(200);
  expect(new Set(body.codigos).size).toBe(10);
  expect((await vera.leer('/sesion')).status).toBe(200);
  expect(base.accesoPendiente.filas).toEqual([]);
  expect(base.auditoria.filas).toMatchObject([{ accion: 'alta', resultado: 'correcto' }]);
});

it('la primera vez da la bienvenida; si se rehace, dice que lo de antes ya no vale', async () => {
  await abrir();
  await vera.enviar('/alta/terminar', { codigo: await elegirContrasena() });
  expect(await leerAsuntos()).toEqual(['¡Ya tienes tu oficina!']);

  await abrir();
  await vera.enviar('/alta/terminar', { codigo: await elegirContrasena() });
  expect(await leerAsuntos()).toEqual(['¡Ya tienes tu oficina!', 'Tu oficina tiene llaves nuevas']);
});

it('el código QR lleva el dominio y el correo', async () => {
  await abrir();

  const { body } = await vera.enviar('/alta/contrasena', { contrasena: CONTRASENA });

  expect(body.direccion).toContain('otpauth://totp/oficina.test:vera%40ejemplo.test?');
  expect(body.direccion).toContain(`secret=${body.secreto}`);
});

it('un enlace inventado o caducado no abre nada', async () => {
  const secreto = await crearEnlace(aplicacion, usuariaId);
  expect((await vera.enviar('/alta/abrir', { secreto: 'inventado' })).body.codigo).toBe(
    'ENLACE_NO_VALIDO',
  );
  ahora = new Date(ahora.getTime() + 30 * MINUTO);

  expect((await vera.enviar('/alta/abrir', { secreto })).body.codigo).toBe('ENLACE_NO_VALIDO');
});

it('una contraseña con su nombre se rechaza, y a la décima hay que volver a abrir el enlace', async () => {
  await abrir();
  for (let i = 0; i < 10; i += 1) {
    const { body } = await vera.enviar('/alta/contrasena', { contrasena: 'vera y sus barcos' });
    expect(body.codigo).toBe('DATOS_NO_VALIDOS');
  }

  const { body } = await vera.enviar('/alta/contrasena', { contrasena: CONTRASENA });
  expect(body.codigo).toBe('ALTA_CADUCADA');
});

it('no se puede terminar sin haber elegido contraseña', async () => {
  await abrir();

  expect((await vera.enviar('/alta/terminar', { codigo: '123456' })).status).toBe(400);
});

it('un código malo no activa la cuenta y queda en la auditoría', async () => {
  await abrir();
  const codigo = await elegirContrasena();
  const malo = codigo === '000000' ? '000001' : '000000';

  expect((await vera.enviar('/alta/terminar', { codigo: malo })).body.codigo).toBe(
    'CODIGO_NO_VALIDO',
  );
  expect(base.usuaria.filas).toMatchObject([{ totpActivadoEn: null, contrasenaHash: null }]);
  expect(base.auditoria.filas).toMatchObject([{ accion: 'alta', resultado: 'fallido' }]);
});

it('si el enlace se gasta mientras tanto, no se guarda nada', async () => {
  await abrir();
  const codigo = await elegirContrasena();
  for (const enlace of base.enlaceUnUso.filas) enlace['usadoEn'] = ahora;

  expect((await vera.enviar('/alta/terminar', { codigo })).body.codigo).toBe('ENLACE_NO_VALIDO');
  expect(base.usuaria.filas).toMatchObject([{ totpActivadoEn: null }]);
});
