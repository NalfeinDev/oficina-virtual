import { setTimeout as esperar } from 'node:timers/promises';

import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { ContrasenasFiltradasService } from '../../src/infraestructura/contrasenas-filtradas/contrasenas-filtradas.service.js';
import { AuditoriaRepository } from '../../src/modulos/acceso/auditoria.repository.js';
import { prepararApiConBase } from '../apoyo/api-con-base.js';
import { crearEnlace } from '../fabricas/enlace.js';
import { codigoDe, CONTRASENA, otroCodigo } from '../fabricas/usuaria.js';

const NUEVA = 'siete barcos de papel';
const MINUTO = 60_000;
const MEDIO_MINUTO = 30_000;
const PAREJAS_DE_PETICIONES = 15;
const MS_DE_UN_CORREO_LENTO = 150;
const MS_QUE_NO_DELATAN = 15;
const ENLACE = /https:\/\/oficina\.test\/restablecer#([\w-]{43})/;

const api = prepararApiConBase();

beforeEach(() => {
  vi.spyOn(
    api.aplicacion.get(ContrasenasFiltradasService, { strict: false }),
    'estaFiltrada',
  ).mockResolvedValue(false);
});

afterEach(() => vi.restoreAllMocks());

const pedir = (correo = api.usuaria.correo, ip?: string) =>
  api.navegador(ip).enviar('/contrasena/olvidada', { correo });

const pedirDesde = async (ip: string, quien: string) =>
  (await pedir(`${quien}@ejemplo.test`, ip)).status;

async function recibirSecreto(): Promise<string> {
  expect((await pedir()).status).toBe(204);
  const carta = (await api.leerCartas()).findLast(({ texto }) => ENLACE.test(texto));
  return ENLACE.exec(carta?.texto ?? '')?.[1] ?? '';
}

const restablecer = (secreto: string, codigo = codigoDe(api.usuaria, api.ahora)) =>
  api.navegador().enviar('/contrasena/restablecer', { secreto, codigo, contrasena: NUEVA });

const comprobar = (secreto: string) =>
  api.navegador().enviar('/contrasena/comprobar-enlace', { secreto });

const NO_VALE = ['ENLACE_NO_VALIDO', 'ENLACE_NO_VALIDO'];

const comprobarYGuardar = async (secreto: string) => [
  (await comprobar(secreto)).body.codigo,
  (await restablecer(secreto)).body.codigo,
];

async function cronometrar(correo: string, ip: string): Promise<number> {
  const empieza = performance.now();
  expect((await pedir(correo, ip)).status).toBe(204);
  return performance.now() - empieza;
}

const calcularMediana = (valores: number[]) =>
  valores.toSorted((a, b) => a - b)[Math.floor(valores.length / 2)] ?? Infinity;

const entrar = (contrasena: string) =>
  api.navegador().enviar('/entrar', { correo: api.usuaria.correo, contrasena });

it('correo, enlace y código cambian la contraseña, cierran todo y avisan', async () => {
  const antes = await api.entrarDelTodo({ confiar: true });
  api.pasar(MEDIO_MINUTO);
  const secreto = await recibirSecreto();
  expect((await antes.leer('/sesion')).status).toBe(200);

  expect((await restablecer(secreto)).status).toBe(204);

  expect((await antes.leer('/sesion')).status).toBe(401);
  expect(await api.contar('dispositivos_confianza')).toBe(0);
  expect((await entrar(CONTRASENA)).status).toBe(401);
  expect((await entrar(NUEVA)).body).toEqual({ siguiente: 'codigo' });
  expect((await api.leerCartas()).map(({ asunto }) => asunto)).toContain(
    'La contraseña de tu oficina ha cambiado',
  );
});

it('sin el segundo factor el enlace no sirve, y no se gasta', async () => {
  const secreto = await recibirSecreto();
  const malo = await restablecer(secreto, otroCodigo(codigoDe(api.usuaria, api.ahora)));

  expect(malo.body.codigo).toBe('CODIGO_NO_VALIDO');
  expect((await entrar(CONTRASENA)).status).toBe(200);
  expect((await restablecer(secreto)).status).toBe(204);
});

it('con el móvil perdido vale un código de recuperación, una sola vez', async () => {
  const sesion = await api.entrarDelTodo();
  const [codigo] = (await sesion.enviar('/codigos-recuperacion')).body.codigos;

  expect((await restablecer(await recibirSecreto(), codigo)).status).toBe(204);
  expect((await restablecer(await recibirSecreto(), codigo)).body.codigo).toBe('CODIGO_NO_VALIDO');
});

it('un correo que no existe responde lo mismo, cuenta igual y no envía nada', async () => {
  const respuestas = [];
  for (let i = 0; i < 4; i += 1) {
    respuestas.push([await pedir(), await pedir('nadie@ejemplo.test', '198.51.100.250')]);
  }

  for (const [real, inventado] of respuestas) {
    expect(inventado?.status).toBe(real?.status);
    expect(inventado?.body.mensaje).toBe(real?.body.mensaje);
    expect(inventado?.body.esperaEnSegundos).toBe(real?.body.esperaEnSegundos);
  }
  expect(respuestas.at(-1)?.[0]?.status).toBe(429);
  expect((await api.leerCartas()).every(({ para }) => para === api.usuaria.correo)).toBe(true);
});

it('tres por hora desde un sitio, se escriba como se escriba el correo', async () => {
  for (const correo of [
    api.usuaria.correo,
    api.usuaria.correo.toUpperCase(),
    ` ${api.usuaria.correo} `,
  ]) {
    expect((await pedir(correo)).status).toBe(204);
  }
  expect((await pedir()).body.esperaEnSegundos).toBe(3600);

  api.pasar(60 * MINUTO);
  expect((await pedir()).status).toBe(204);
});

it('quien pide enlaces desde otro sitio se gasta los suyos, y ella recibe el que pide', async () => {
  for (let i = 0; i < 3; i += 1) await pedir(undefined, '203.0.113.7');
  expect((await pedir(undefined, '203.0.113.7')).status).toBe(429);

  expect((await restablecer(await recibirSecreto())).status).toBe(204);
});

it('desde muchas IP no le llenan el buzón, exista o no la cuenta', async () => {
  for (const correo of [api.usuaria.correo, 'nadie@ejemplo.test']) {
    const estados = [];
    for (let i = 0; i < 12; i += 1) {
      estados.push((await pedir(correo, `203.0.113.${i + 1}`)).status);
    }
    expect(estados).toEqual([...Array(5).fill(204), ...Array(7).fill(429)]);
  }
  expect(await api.leerCartas()).toHaveLength(5);
});

it('mientras dura ese ataque, siempre tiene en el buzón un enlace que sirve', async () => {
  for (let minuto = 0; minuto < 120; minuto += 5) {
    for (const sitio of [1, 2, 3]) await pedir(undefined, `198.51.${sitio}.${minuto + 1}`);
    const secreto = ENLACE.exec((await api.leerCartas()).at(-1)?.texto ?? '')?.[1] ?? '';
    const datos = { secreto };
    const ip = `192.0.2.${minuto + 1}`;
    const { status } = await api.enviar('/acceso/contrasena/comprobar-enlace', datos, { ip });
    expect(status).toBe(204);
    api.pasar(5 * MINUTO);
  }
  expect((await api.leerCartas()).length).toBeLessThanOrEqual(17);
});

it('en un navegador donde ya ha entrado, ese ataque no le impide recibir el suyo', async () => {
  const ella = await api.entrarDelTodo();
  for (let i = 0; i < 7; i += 1) await pedir(undefined, `203.0.113.${i + 1}`);

  const datos = { correo: api.usuaria.correo };
  for (let i = 0; i < 3; i += 1) {
    expect((await ella.enviar('/contrasena/olvidada', datos)).status).toBe(204);
  }
  expect((await ella.enviar('/contrasena/olvidada', datos)).status).toBe(429);
  expect((await api.leerCartas()).filter(({ texto }) => ENLACE.test(texto))).toHaveLength(8);
});

it('si el correo de la cuenta real tarda, la respuesta no espera', async () => {
  const { promise, resolve } = Promise.withResolvers<void>();
  const enviar = vi.spyOn(api.buzon, 'enviar').mockReturnValue(promise);

  expect((await pedir()).status).toBe(204);

  await vi.waitFor(() => expect(enviar).toHaveBeenCalledOnce());
  resolve();
});

it.each([
  ['correo', '/contrasena/olvidada', { correo: '' }],
  ['secreto', '/contrasena/comprobar-enlace', { secreto: '' }],
  ['secreto', '/contrasena/restablecer', { secreto: '', codigo: '123456', contrasena: NUEVA }],
  ['codigo', '/contrasena/restablecer', { secreto: 'algo', codigo: '', contrasena: NUEVA }],
  ['contrasena', '/contrasena/restablecer', { secreto: 'algo', codigo: '123456', contrasena: '' }],
])('sin %s responde 400 y señala el campo', async (campo, ruta, datos) => {
  const { status, body } = await api.navegador().enviar(ruta, datos);

  expect({ status, campos: Object.keys(body.campos) }).toEqual({ status: 400, campos: [campo] });
});

it('no admite una contraseña filtrada, y el enlace sigue valiendo', async () => {
  const secreto = await recibirSecreto();
  vi.spyOn(
    api.aplicacion.get(ContrasenasFiltradasService, { strict: false }),
    'estaFiltrada',
  ).mockResolvedValueOnce(true);

  expect(Object.keys((await restablecer(secreto)).body.campos)).toEqual(['contrasena']);
  expect((await restablecer(secreto)).status).toBe(204);
});

it('diez por hora e IP, aunque cada vez sea otro correo', async () => {
  for (let i = 0; i < 10; i += 1) {
    expect((await pedir(`nadie${i}@ejemplo.test`)).status).toBe(204);
  }

  expect((await pedir('nadie10@ejemplo.test')).status).toBe(429);
});

it('en IPv6 cuenta el bloque /64, y no más', async () => {
  for (let i = 0; i < 10; i += 1) {
    expect(await pedirDesde(`2001:db8:0:1:${i + 1}::1`, `nadie${i}`)).toBe(204);
  }

  expect(await pedirDesde('2001:db8:0:1:ffff::1', 'nadie10')).toBe(429);
  expect(await pedirDesde('2001:db8:0:2::1', 'nadie10')).toBe(204);
});

it('pedir otro no anula el anterior, y al usar uno dejan de valer todos', async () => {
  const primero = await recibirSecreto();
  const segundo = await recibirSecreto();
  expect((await comprobar(segundo)).status).toBe(204);

  expect((await restablecer(primero)).status).toBe(204);
  api.pasar(MEDIO_MINUTO);
  expect(await comprobarYGuardar(primero)).toEqual(NO_VALE);
  expect(await comprobarYGuardar(segundo)).toEqual(NO_VALE);
});

it('cada uno caduca a su hora', async () => {
  const primero = await recibirSecreto();
  api.pasar(10 * MINUTO);
  const segundo = await recibirSecreto();

  api.pasar(5 * MINUTO);
  expect((await comprobar(primero)).body.codigo).toBe('ENLACE_NO_VALIDO');
  expect((await restablecer(segundo)).status).toBe(204);
});

it('dos enlaces vivos a la vez cambian la contraseña una sola', async () => {
  const sesion = await api.entrarDelTodo();
  const { codigos } = (await sesion.enviar('/codigos-recuperacion')).body;
  const secretos = [await recibirSecreto(), await recibirSecreto()];

  const estados = await Promise.all(
    secretos.map(async (secreto, i) => (await restablecer(secreto, codigos[i])).status),
  );

  expect(estados.toSorted((a, b) => a - b)).toEqual([204, 401]);
});

it('vale a los 14:59 y no a los 15:00', async () => {
  const secreto = await recibirSecreto();
  api.pasar(15 * MINUTO);
  expect((await restablecer(secreto)).body.codigo).toBe('ENLACE_NO_VALIDO');

  const otro = await recibirSecreto();
  api.pasar(15 * MINUTO - 1000);
  expect((await restablecer(otro)).status).toBe(204);
});

it('el mismo enlace, dos veces a la vez, cambia la contraseña una sola', async () => {
  const sesion = await api.entrarDelTodo();
  const { codigos } = (await sesion.enviar('/codigos-recuperacion')).body;
  const secreto = await recibirSecreto();

  const estados = await Promise.all(
    [codigos[0], codigos[1]].map(async (codigo) => (await restablecer(secreto, codigo)).status),
  );

  expect(estados.toSorted((a, b) => a - b)).toEqual([204, 401]);
  const { rows } = await api.base.query(
    'SELECT 1 FROM codigos_recuperacion WHERE usado_en IS NULL',
  );
  expect(rows).toHaveLength(9);
});

it('comprobar el enlace no lo gasta, y solo dice si vale', async () => {
  const secreto = await recibirSecreto();

  for (let i = 0; i < 3; i += 1) {
    const respuesta = await comprobar(secreto);
    expect(respuesta.status).toBe(204);
    expect(respuesta.text).toBe('');
    expect(respuesta.headers['set-cookie']).toBeUndefined();
  }
  expect((await restablecer(secreto)).status).toBe(204);
});

it.each([
  ['usado', (secreto: string) => restablecer(secreto)],
  ['caducado', async () => api.pasar(15 * MINUTO)],
])('un enlace %s no vale ni al comprobarlo ni al guardar', async (_, estropear) => {
  const secreto = await recibirSecreto();
  await estropear(secreto);

  expect(await comprobarYGuardar(secreto)).toEqual(NO_VALE);
});

it('manipulado, inventado o de alta responde igual que uno caducado', async () => {
  const secreto = await recibirSecreto();
  const otraLetra = secreto.startsWith('a') ? 'b' : 'a';
  const malos = [
    otraLetra + secreto.slice(1),
    secreto.slice(0, -1),
    `${secreto}a`,
    await crearEnlace(api.aplicacion, api.usuaria.id, 'alta'),
  ];

  for (const malo of malos) expect(await comprobarYGuardar(malo)).toEqual(NO_VALE);
  expect((await restablecer(secreto)).status).toBe(204);
});

it('probar enlaces a ciegas acaba esperando, también al comprobar', async () => {
  const secreto = await recibirSecreto();
  const respuestas = [];
  for (let i = 0; i < 20; i += 1) respuestas.push(await comprobar(`inventado-${i}`));

  expect(respuestas[0]?.body.codigo).toBe('ENLACE_NO_VALIDO');
  expect(respuestas.at(-1)?.status).toBe(429);
  expect((await comprobar(secreto)).status).toBe(429);
});

it('cinco códigos malos hacen esperar, y después el enlace sigue valiendo', async () => {
  const secreto = await recibirSecreto();
  const malo = otroCodigo(codigoDe(api.usuaria, api.ahora));
  for (let i = 0; i < 5; i += 1) expect((await restablecer(secreto, malo)).status).toBe(401);
  expect((await restablecer(secreto)).status).toBe(429);

  api.pasar(MEDIO_MINUTO);
  expect((await restablecer(secreto)).status).toBe(204);
});

it('no abre ninguna sesión, y para entrar hace falta otro código', async () => {
  const navegador = await api.entrarDelTodo({ confiar: true });
  api.pasar(MEDIO_MINUTO);
  const codigo = codigoDe(api.usuaria, api.ahora);
  const datos = { secreto: await recibirSecreto(), codigo, contrasena: NUEVA };
  expect((await navegador.enviar('/contrasena/restablecer', datos)).status).toBe(204);
  expect(await api.contar('sesiones')).toBe(0);

  const { correo } = api.usuaria;
  expect((await navegador.enviar('/entrar', { correo, contrasena: NUEVA })).body).toEqual({
    siguiente: 'codigo',
  });
  const repetido = await navegador.enviar('/codigo', { codigo, confiar: false });
  expect(repetido.body.codigo).toBe('CODIGO_YA_USADO');
  api.pasar(MEDIO_MINUTO);
  const siguiente = { codigo: codigoDe(api.usuaria, api.ahora), confiar: false };
  expect((await navegador.enviar('/codigo', siguiente)).status).toBe(204);
});

it('a quien solo tiene el enlace no se le dice que un código ya se ha usado', async () => {
  await api.entrarDelTodo();
  const secreto = await recibirSecreto();
  const usado = codigoDe(api.usuaria, api.ahora);

  const respuestas = [
    await restablecer(secreto, usado),
    await restablecer(secreto, otroCodigo(usado)),
  ];

  expect(respuestas.map(({ body }) => body.codigo)).toEqual([
    'CODIGO_NO_VALIDO',
    'CODIGO_NO_VALIDO',
  ]);
});

it('la carta lleva el enlace también en HTML, sin nada de fuera', async () => {
  const secreto = await recibirSecreto();
  const [carta] = await api.leerCartas();

  const direcciones = carta?.html.match(/https?:[^"<\s]+/g) ?? [];
  expect(new Set(direcciones)).toEqual(new Set([`https://oficina.test/restablecer#${secreto}`]));
  expect(carta?.html).not.toMatch(/<img(?! src="cid:)|<link|<script|<iframe|url\(|@import/i);
});

it('tarda lo mismo exista o no la cuenta, aunque el correo vaya lento', async () => {
  vi.spyOn(api.buzon, 'enviar').mockImplementation(() => esperar(MS_DE_UN_CORREO_LENTO));
  const tiempos = { real: [] as number[], inventado: [] as number[] };
  for (let i = 0; i < PAREJAS_DE_PETICIONES; i += 1) {
    const { correo } = await api.crearOtraUsuaria();
    tiempos.real.push(await cronometrar(correo, `203.0.113.${i + 1}`));
    await api.leerCartas();
    tiempos.inventado.push(await cronometrar(`nadie${i}@ejemplo.test`, `203.0.113.${i + 101}`));
  }

  const diferencia = Math.abs(calcularMediana(tiempos.real) - calcularMediana(tiempos.inventado));
  expect(diferencia).toBeLessThan(MS_QUE_NO_DELATAN);
});

it('si falla al guardar, la contraseña sigue y no se gastan ni el enlace ni el código', async () => {
  const secreto = await recibirSecreto();
  const auditoria = api.aplicacion.get(AuditoriaRepository, { strict: false });
  vi.spyOn(auditoria, 'anotar').mockRejectedValueOnce(new Error('sin auditoría'));

  expect((await restablecer(secreto)).status).toBe(500);
  expect((await entrar(CONTRASENA)).status).toBe(200);
  expect((await restablecer(secreto)).status).toBe(204);
});

it('ni el secreto ni el correo llegan al registro o a la base', async () => {
  const secreto = await recibirSecreto();
  await restablecer(secreto);

  const { rows } = await api.base.query('SELECT * FROM enlaces_un_uso');
  expect(JSON.stringify(rows)).not.toContain(secreto);
  for (const dato of [secreto, NUEVA, api.usuaria.correo]) {
    expect(JSON.stringify(api.lineas)).not.toContain(dato);
  }
});
