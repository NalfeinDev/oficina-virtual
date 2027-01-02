import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { ContrasenasFiltradasService } from '../../src/infraestructura/contrasenas-filtradas/contrasenas-filtradas.service.js';
import { prepararApiConBase } from '../apoyo/api-con-base.js';
import type { Navegador } from '../apoyo/navegador.js';
import { crearEnlace } from '../fabricas/enlace.js';
import { codigoDe, CONTRASENA, otroCodigo } from '../fabricas/usuaria.js';

const NUEVA = 'siete barcos de papel';
const MEDIO_MINUTO = 30_000;
const HORA = 60 * 60_000;
const DIA = 24 * HORA;
const LA_SABEN = 'Alguien sabe la contraseña de tu oficina';
const CERRADO = 'HAY_QUE_CAMBIAR_LA_CONTRASENA';

const api = prepararApiConBase();

beforeEach(() => {
  vi.spyOn(
    api.aplicacion.get(ContrasenasFiltradasService, { strict: false }),
    'estaFiltrada',
  ).mockResolvedValue(false);
});

afterEach(() => vi.restoreAllMocks());

const bueno = () => codigoDe(api.usuaria, api.ahora);
const entrar = (navegador: Navegador, contrasena = CONTRASENA) =>
  navegador.enviar('/entrar', { correo: api.usuaria.correo, contrasena });
const escribir = (navegador: Navegador, codigo: string) =>
  navegador.enviar('/codigo', { codigo, confiar: false });
const identificar = (navegador: Navegador, codigo: string, contrasena = CONTRASENA) =>
  navegador.enviar('/identificar-de-nuevo', { contrasena, codigo });

let ultimaIp = 0;
const otraIp = () => {
  ultimaIp += 1;
  return `203.0.113.${ultimaIp}`;
};

async function fallarDesde(ip: string): Promise<string> {
  const navegador = api.navegador(ip);
  expect((await entrar(navegador)).status).toBe(200);
  return (await escribir(navegador, otroCodigo(bueno()))).body.codigo;
}

async function fallarVeces(veces: number): Promise<string[]> {
  const codigos = [];
  for (let i = 0; i < veces; i += 1) codigos.push(await fallarDesde(otraIp()));
  return codigos;
}

const contarAvisos = async () =>
  (await api.leerCartas()).filter(({ asunto }) => asunto === LA_SABEN).length;

it('al décimo fallo del día se dejan de aceptar, también el bueno y desde otro sitio', async () => {
  const aMedias = api.navegador(otraIp());
  await entrar(aMedias);

  expect(await fallarVeces(10)).toEqual([...Array(9).fill('CODIGO_NO_VALIDO'), CERRADO]);

  const respuesta = await escribir(aMedias, bueno());
  expect(respuesta.status).toBe(403);
  expect(respuesta.body.codigo).toBe(CERRADO);
  expect((await entrar(api.navegador())).body.codigo).toBe(CERRADO);
  api.pasar(3 * DIA);
  expect((await entrar(api.navegador())).body.codigo).toBe(CERRADO);
});

it('a la vez desde muchas IP tampoco se prueban más de diez', async () => {
  const navegadores = Array.from({ length: 14 }, () => api.navegador(otraIp()));
  for (const navegador of navegadores) await entrar(navegador);

  const respuestas = await Promise.all(
    navegadores.map((navegador) => escribir(navegador, otroCodigo(bueno()))),
  );

  expect(respuestas.filter(({ status }) => status === 403).length).toBeGreaterThanOrEqual(5);
  const { rows } = await api.base.query(
    "SELECT fallos FROM intentos_acceso WHERE tipo = 'codigo_del_dia'",
  );
  expect(rows).toEqual([{ fallos: 10 }]);
});

it('nueve en un día y uno al siguiente no cierran nada', async () => {
  await fallarVeces(9);
  api.pasar(DIA);
  expect(await fallarVeces(1)).toEqual(['CODIGO_NO_VALIDO']);

  await expect(api.entrarDelTodo()).resolves.toBeDefined();
});

it('un solo correo, que explica qué pasa y qué hacer', async () => {
  await fallarVeces(10);
  for (let i = 0; i < 24; i += 1) {
    api.pasar(HORA);
    await entrar(api.navegador());
  }

  const cartas = (await api.leerCartas()).filter(({ asunto }) => asunto === LA_SABEN);
  expect(cartas).toHaveLength(1);
  expect(cartas[0]?.texto).toContain('Con diez códigos malos en un día dejo de aceptarlos');
  expect(cartas[0]?.texto).toContain('«He olvidado la contraseña»');
});

it('aunque se pruebe despacio, al cerrarse también avisa', async () => {
  const ip = otraIp();
  for (let i = 0; i < 10; i += 1) {
    await fallarDesde(ip);
    api.pasar(2 * HORA);
  }

  expect(await contarAvisos()).toBe(1);
});

it('su sesión abierta y su dispositivo de confianza siguen funcionando', async () => {
  const ella = await api.entrarDelTodo({ confiar: true });
  await fallarVeces(10);

  expect((await ella.leer('/sesion')).status).toBe(200);
  expect((await entrar(ella)).body).toEqual({ siguiente: 'oficina' });
  expect((await ella.leer('/sesion')).status).toBe(200);
});

it('al cambiarla con el enlace del correo se vuelve a aceptar, y se volvería a avisar', async () => {
  await fallarVeces(10);
  const secreto = await crearEnlace(api.aplicacion, api.usuaria.id, 'recuperar_contrasena');
  const datos = { secreto, codigo: bueno(), contrasena: NUEVA };
  expect((await api.navegador().enviar('/contrasena/restablecer', datos)).status).toBe(204);
  api.pasar(MEDIO_MINUTO);

  const navegador = api.navegador();
  expect((await entrar(navegador, NUEVA)).body).toEqual({ siguiente: 'codigo' });
  for (let i = 0; i < 2; i += 1) await escribir(navegador, otroCodigo(bueno()));
  expect((await escribir(navegador, bueno())).status).toBe(204);
  expect(await contarAvisos()).toBe(2);
});

it('cambiarla desde una sesión recién identificada también lo abre', async () => {
  const ella = await api.entrarDelTodo();
  await fallarVeces(10);
  expect((await ella.cambiar('/contrasena', { contrasena: NUEVA })).status).toBe(204);

  expect((await entrar(api.navegador(), NUEVA)).body).toEqual({ siguiente: 'codigo' });
});

it('los de confirmar quién es cuentan en los mismos diez', async () => {
  const ella = await api.entrarDelTodo({ confiar: true });
  api.pasar(MEDIO_MINUTO);
  for (let i = 0; i < 3; i += 1) await identificar(ella, otroCodigo(bueno()));

  expect(await fallarVeces(7)).toEqual([...Array(6).fill('CODIGO_NO_VALIDO'), CERRADO]);
  expect((await identificar(ella, bueno())).body.codigo).toBe(CERRADO);
});

it('cerrados los códigos, seguir probando a confirmar quién es cierra esa sesión', async () => {
  const intruso = await api.entrarDelTodo();
  await fallarVeces(10);

  const codigos = [];
  for (let i = 0; i < 5; i += 1)
    codigos.push((await identificar(intruso, bueno(), 'mala')).body.codigo);

  expect(codigos).toEqual([...Array(4).fill(CERRADO), 'SESION_CERRADA']);
});

it('un código cada varias horas también avisa de que saben la contraseña', async () => {
  const ip = otraIp();
  await fallarDesde(ip);
  api.pasar(3 * HORA);
  await fallarDesde(ip);

  expect(await contarAvisos()).toBe(1);
});

it('acertar entre medias no borra los fallos del día', async () => {
  await fallarVeces(9);
  await api.entrarDelTodo();
  api.pasar(MEDIO_MINUTO);

  expect(await fallarVeces(1)).toEqual([CERRADO]);
});
