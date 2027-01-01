import { randomUUID } from 'node:crypto';

import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { ContrasenasFiltradasService } from '../../src/infraestructura/contrasenas-filtradas/contrasenas-filtradas.service.js';
import { InvitacionesService } from '../../src/modulos/acceso/invitaciones.service.js';
import { crearTotp } from '../../src/modulos/acceso/reglas/totp.js';
import { prepararApiConBase } from '../apoyo/api-con-base.js';
import { listarRutas } from '../apoyo/rutas.js';
import { crearEnlace } from '../fabricas/enlace.js';
import { codigoDe, CONTRASENA } from '../fabricas/usuaria.js';

const NUEVA = 'siete barcos de papel';
const MINUTO = 60_000;

const api = prepararApiConBase();

beforeEach(() => {
  vi.spyOn(
    api.aplicacion.get(ContrasenasFiltradasService, { strict: false }),
    'estaFiltrada',
  ).mockResolvedValue(false);
});

afterEach(() => vi.restoreAllMocks());

async function prepararFinal(secreto: string, navegador = api.navegador()) {
  expect((await navegador.enviar('/alta/abrir', { secreto })).status).toBe(200);
  const { body } = await navegador.enviar('/alta/contrasena', { contrasena: NUEVA });
  const codigo = crearTotp(body.secreto).generate({ timestamp: api.ahora.getTime() });
  return { navegador, codigo, secretoTotp: String(body.secreto) };
}

const pedirEnlace = () => crearEnlace(api.aplicacion, api.usuaria.id);

it('al rehacer el alta vale lo antiguo hasta terminar; después, sesiones y dispositivos caen', async () => {
  const antiguo = await api.entrarDelTodo({ confiar: true });
  const { navegador, codigo } = await prepararFinal(await pedirEnlace());
  expect((await antiguo.leer('/sesion')).status).toBe(200);

  const { body } = await navegador.enviar('/alta/terminar', { codigo });

  expect(body.codigos).toHaveLength(10);
  expect((await navegador.leer('/sesion')).status).toBe(200);
  expect((await antiguo.leer('/sesion')).status).toBe(401);
  const datos = { correo: api.usuaria.correo, contrasena: NUEVA };
  expect((await antiguo.enviar('/entrar', datos)).body).toEqual({ siguiente: 'codigo' });
  expect((await antiguo.enviar('/entrar', { ...datos, contrasena: CONTRASENA })).status).toBe(401);
});

it('en la base no quedan el secreto del enlace, ni el del segundo factor, ni los códigos', async () => {
  const secreto = await pedirEnlace();
  const { navegador, codigo, secretoTotp } = await prepararFinal(secreto);
  const { rows: pendientes } = await api.base.query('SELECT * FROM accesos_pendientes');
  const { body } = await navegador.enviar('/alta/terminar', { codigo });

  const tablas = ['usuarias', 'enlaces_un_uso', 'codigos_recuperacion', 'auditoria', 'sesiones'];
  const guardado: unknown[] = [pendientes, api.lineas];
  for (const tabla of tablas) guardado.push((await api.base.query(`SELECT * FROM ${tabla}`)).rows);

  for (const dato of [secreto, secretoTotp, NUEVA, ...body.codigos]) {
    expect(JSON.stringify(guardado)).not.toContain(dato);
  }
});

it('abrir el enlace varias veces no lo gasta; terminar el alta, sí', async () => {
  const secreto = await pedirEnlace();
  for (let i = 0; i < 3; i += 1) {
    expect((await api.navegador().enviar('/alta/abrir', { secreto })).status).toBe(200);
  }
  const { navegador, codigo } = await prepararFinal(secreto);
  await navegador.enviar('/alta/terminar', { codigo });

  const { body } = await api.navegador().enviar('/alta/abrir', { secreto });
  expect(body.codigo).toBe('ENLACE_NO_VALIDO');
});

it('de dos finales a la vez, solo uno termina', async () => {
  const secreto = await pedirEnlace();
  const uno = await prepararFinal(secreto);
  const otro = await prepararFinal(secreto);

  const respuestas = await Promise.all(
    [uno, otro].map(({ navegador, codigo }) => navegador.enviar('/alta/terminar', { codigo })),
  );

  expect(respuestas.filter(({ status }) => status === 200)).toHaveLength(1);
  expect((await api.base.query('SELECT 1 FROM sesiones')).rowCount).toBe(1);
  expect((await api.base.query('SELECT 1 FROM codigos_recuperacion')).rowCount).toBe(10);
});

it('el enlace vale a los 29:59 y no a los 30:00, y el paso caduca con él', async () => {
  const secreto = await pedirEnlace();
  api.pasar(30 * MINUTO - 1000);
  const navegador = api.navegador();
  expect((await navegador.enviar('/alta/abrir', { secreto })).status).toBe(200);

  api.pasar(1000);
  expect((await api.navegador().enviar('/alta/abrir', { secreto })).status).toBe(401);
  const { body } = await navegador.enviar('/alta/contrasena', { contrasena: NUEVA });
  expect(body.codigo).toBe('ALTA_CADUCADA');
});

async function recibirInvitacion() {
  await api.base.query('DELETE FROM usuarias');
  const invitaciones = api.aplicacion.get(InvitacionesService, { strict: false });
  const datos = { correo: 'leo@ejemplo.test', nombre: 'Leo' };
  await invitaciones.enviarPorCorreo(datos, await invitaciones.buscarCuenta());
  const [carta] = (await api.leerCartas()).splice(0);
  return /alta#([\w-]{43})/.exec(carta?.texto ?? '')?.[1] ?? '';
}

it('la invitación por correo vale 24 horas, el paso 30 minutos, y no sale en los registros', async () => {
  const secreto = await recibirInvitacion();
  const navegador = api.navegador();
  expect((await navegador.enviar('/alta/abrir', { secreto })).status).toBe(200);
  api.pasar(30 * MINUTO);
  const { body } = await navegador.enviar('/alta/contrasena', { contrasena: NUEVA });
  expect(body.codigo).toBe('ALTA_CADUCADA');

  api.pasar(23.5 * 60 * MINUTO - 1000);
  expect((await navegador.enviar('/alta/abrir', { secreto })).status).toBe(200);
  api.pasar(1000);
  expect((await navegador.enviar('/alta/abrir', { secreto })).status).toBe(401);

  expect(secreto).toHaveLength(43);
  expect(JSON.stringify(api.lineas)).not.toContain(secreto);
  await api.base.query('DELETE FROM usuarias');
});

it('una cuenta activa no se puede rehacer por correo', async () => {
  const invitaciones = api.aplicacion.get(InvitacionesService, { strict: false });
  const cuenta = await invitaciones.buscarCuenta();
  const datos = { correo: api.usuaria.correo, nombre: 'Vera' };

  await expect(invitaciones.enviarPorCorreo(datos, cuenta)).rejects.toThrow('cuenta activa');
  await expect(invitaciones.enviarPorCorreo(datos, undefined)).rejects.toThrow('ha cambiado');

  expect(await api.leerCartas()).toEqual([]);
  expect(await api.contar('enlaces_un_uso')).toBe(0);
});

it('un enlace de recuperar no sirve de alta', async () => {
  const secreto = await crearEnlace(api.aplicacion, api.usuaria.id, 'recuperar_contrasena');

  expect((await api.navegador().enviar('/alta/abrir', { secreto })).status).toBe(401);
});

it('tras 20 enlaces inventados, la IP espera', async () => {
  const navegador = api.navegador();
  for (let i = 0; i < 20; i += 1) {
    await navegador.enviar('/alta/abrir', { secreto: `inventado${i}` });
  }

  const { rows } = await api.base.query('SELECT fallos, siguiente_intento_en FROM intentos_acceso');
  expect(rows).toEqual([
    { fallos: 20, siguiente_intento_en: new Date(api.ahora.getTime() + 30_000) },
  ]);
});

it.each([
  ['de 14 caracteres', 'a'.repeat(14)],
  ['de 129 caracteres', 'a'.repeat(129)],
  ['vacía', ''],
  ['con su nombre', 'vera y sus barcos'],
])('una contraseña %s se rechaza', async (_caso, contrasena) => {
  const navegador = api.navegador();
  await navegador.enviar('/alta/abrir', { secreto: await pedirEnlace() });

  const { status, body } = await navegador.enviar('/alta/contrasena', { contrasena });

  expect(status).toBe(400);
  expect(Object.keys(body.campos)).toEqual(['contrasena']);
});

it.each([15, 128])('una contraseña de %i caracteres vale, y se entra con ella', async (largo) => {
  const contrasena = 'ñ'.repeat(largo);
  const navegador = api.navegador();
  await navegador.enviar('/alta/abrir', { secreto: await pedirEnlace() });
  const { body } = await navegador.enviar('/alta/contrasena', { contrasena });
  const codigo = crearTotp(body.secreto).generate({ timestamp: api.ahora.getTime() });
  expect((await navegador.enviar('/alta/terminar', { codigo })).status).toBe(200);

  const datos = { correo: api.usuaria.correo, contrasena };
  expect((await api.navegador().enviar('/entrar', datos)).body).toEqual({ siguiente: 'codigo' });
});

it('sin el servicio de contraseñas filtradas decide la lista propia, y el alta sigue', async () => {
  vi.restoreAllMocks();
  vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('sin red'));
  const navegador = api.navegador();
  await navegador.enviar('/alta/abrir', { secreto: await pedirEnlace() });
  const elegir = (contrasena: string) => navegador.enviar('/alta/contrasena', { contrasena });

  expect(Object.keys((await elegir('passwordpassword')).body.campos)).toEqual(['contrasena']);
  expect((await elegir(NUEVA)).status).toBe(200);
});

it('el enlace y el código vacíos responden 400 y señalan el campo', async () => {
  const { navegador } = await prepararFinal(await pedirEnlace());

  const sinCodigo = await navegador.enviar('/alta/terminar', { codigo: '' });
  const sinSecreto = await navegador.enviar('/alta/abrir', { secreto: '' });

  expect([sinCodigo.status, Object.keys(sinCodigo.body.campos)]).toEqual([400, ['codigo']]);
  expect([sinSecreto.status, Object.keys(sinSecreto.body.campos)]).toEqual([400, ['secreto']]);
});

it('a los 5 códigos malos hay que volver a abrir el enlace, que sigue valiendo', async () => {
  const secreto = await pedirEnlace();
  const { navegador, codigo } = await prepararFinal(secreto);
  const malo = codigo === '000000' ? '000001' : '000000';
  for (let i = 0; i < 5; i += 1) await navegador.enviar('/alta/terminar', { codigo: malo });

  expect((await navegador.enviar('/alta/terminar', { codigo })).body.codigo).toBe('ALTA_CADUCADA');
  const denuevo = await prepararFinal(secreto);
  const final = await denuevo.navegador.enviar('/alta/terminar', { codigo: denuevo.codigo });
  expect(final.status).toBe(200);
});

it('con el paso del alta no se entra por el código, ni se lee ningún dato', async () => {
  const navegador = api.navegador();
  await navegador.enviar('/alta/abrir', { secreto: await pedirEnlace() });

  const codigo = codigoDe(api.usuaria, api.ahora);
  expect((await navegador.enviar('/codigo', { codigo, confiar: false })).status).toBe(401);
  expect((await navegador.leer('/sesion')).status).toBe(401);
});

it('ninguna ruta crea cuentas ni enlaces de alta', () => {
  const deAlta = listarRutas(api.aplicacion).filter(({ nombre }) => nombre.includes('alta'));

  expect(deAlta.map(({ nombre }) => nombre)).toEqual([
    'POST /acceso/alta/abrir',
    'POST /acceso/alta/contrasena',
    'POST /acceso/alta/terminar',
  ]);
});

it('dos comandos a la vez dejan una usuaria y un enlace vivo', async () => {
  await api.base.query('DELETE FROM usuarias');
  const invitaciones = api.aplicacion.get(InvitacionesService, { strict: false });
  const crear = () =>
    invitaciones.crearEnlace({ correo: `${randomUUID()}@ejemplo.test`, nombre: 'Vera' }, undefined);

  const resultados = await Promise.allSettled([crear(), crear()]);

  expect(resultados.filter(({ status }) => status === 'fulfilled')).toHaveLength(1);
  expect(await invitaciones.buscarCuenta()).toMatchObject({ estaActiva: false });
  expect((await api.base.query('DELETE FROM usuarias RETURNING 1')).rowCount).toBe(1);
});
