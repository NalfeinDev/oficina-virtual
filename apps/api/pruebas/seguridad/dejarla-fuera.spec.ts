import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { ContrasenasFiltradasService } from '../../src/infraestructura/contrasenas-filtradas/contrasenas-filtradas.service.js';
import { prepararApiConBase } from '../apoyo/api-con-base.js';
import type { Navegador } from '../apoyo/navegador.js';
import { crearEnlace } from '../fabricas/enlace.js';
import { codigoDe, CONTRASENA, otroCodigo } from '../fabricas/usuaria.js';

const NUEVA = 'siete barcos de papel';
const MALA = 'cinco patos en bicicleta';
const OTRA_IP = '203.0.113.7';
const MINUTO = 60_000;
const UN_DIA_DE_MINUTOS = 24 * 60;

const api = prepararApiConBase();

beforeEach(() => {
  vi.spyOn(
    api.aplicacion.get(ContrasenasFiltradasService, { strict: false }),
    'estaFiltrada',
  ).mockResolvedValue(false);
});

afterEach(() => vi.restoreAllMocks());

const datos = (contrasena: string) => ({ correo: api.usuaria.correo, contrasena });

async function agotarLosIntentosDesdeFuera(): Promise<void> {
  for (let i = 0; i < 5; i += 1) {
    await api.enviar('/acceso/entrar', datos(MALA), { ip: OTRA_IP });
  }
  const esperando = await api.enviar('/acceso/entrar', datos(CONTRASENA), { ip: OTRA_IP });
  expect(esperando.status).toBe(429);
}

async function atacarDesdeMuchosSitios(intentos: number): Promise<number[]> {
  const estados = [];
  for (let i = 0; i < intentos; i += 1) {
    const ip = `198.51.${Math.floor(i / 250)}.${(i % 250) + 1}`;
    estados.push((await api.enviar('/acceso/entrar', datos(MALA), { ip })).status);
  }
  return estados;
}

const identificar = (navegador: Navegador, contrasena: string, codigo: string) =>
  navegador.enviar('/identificar-de-nuevo', { contrasena, codigo });

it('quien falla desde otro sitio espera él, y ella entra', async () => {
  await agotarLosIntentosDesdeFuera();

  expect((await api.enviar('/acceso/entrar', datos(CONTRASENA))).status).toBe(200);
  await api.entrarDelTodo();
});

it('un ataque repartido entre muchas IP se frena, y nadie espera más de un minuto', async () => {
  const estados = await atacarDesdeMuchosSitios(60);

  expect(estados).toEqual([...Array(50).fill(401), ...Array(10).fill(429)]);
  api.pasar(MINUTO);
  await atacarDesdeMuchosSitios(2);
  const ella = await api.enviar('/acceso/entrar', datos(CONTRASENA));
  expect(ella.body).toMatchObject({ codigo: 'DEMASIADOS_INTENTOS', esperaEnSegundos: 60 });
  api.pasar(MINUTO);
  expect((await api.enviar('/acceso/entrar', datos(CONTRASENA))).status).toBe(200);
});

it('tras un día de ataque repartido la espera sigue siendo de un minuto', async () => {
  await atacarDesdeMuchosSitios(50);
  await api.base.query("UPDATE intentos_acceso SET fallos = $1 WHERE tipo = 'cuenta'", [
    UN_DIA_DE_MINUTOS,
  ]);
  api.pasar(MINUTO);
  await atacarDesdeMuchosSitios(1);

  const { body } = await api.enviar('/acceso/entrar', datos(CONTRASENA));
  expect(body.esperaEnSegundos).toBe(60);
});

it('en un navegador donde ya ha entrado, ni ese ataque la hace esperar', async () => {
  const ella = await api.entrarDelTodo();
  api.pasar(MINUTO);
  await atacarDesdeMuchosSitios(60);

  expect((await ella.enviar('/entrar', datos(CONTRASENA))).body).toEqual({ siguiente: 'codigo' });
  const codigo = codigoDe(api.usuaria, api.ahora);
  expect((await ella.enviar('/codigo', { codigo, confiar: false })).status).toBe(204);
});

it('ese navegador tiene sus propios cinco fallos, y no vale para otra cuenta', async () => {
  const ella = await api.entrarDelTodo();
  const otra = await api.crearOtraUsuaria();
  for (let i = 0; i < 5; i += 1) {
    expect((await ella.enviar('/entrar', datos(MALA))).status).toBe(401);
  }
  expect((await ella.enviar('/entrar', datos(CONTRASENA))).status).toBe(429);
  expect((await api.enviar('/acceso/entrar', datos(CONTRASENA))).status).toBe(200);

  await ella.enviar('/entrar', { correo: otra.correo, contrasena: MALA });
  const { rows } = await api.base.query(
    "SELECT fallos FROM intentos_acceso WHERE tipo = 'cuenta_origen' ORDER BY fallos",
  );
  expect(rows).toEqual([{ fallos: 0 }, { fallos: 1 }]);
});

it('los fallos de un extraño no le impiden identificarse y cambiar la contraseña', async () => {
  const ella = await api.entrarDelTodo();
  api.pasar(5 * 60_000);
  await agotarLosIntentosDesdeFuera();

  const codigo = codigoDe(api.usuaria, api.ahora);
  expect((await identificar(ella, CONTRASENA, codigo)).status).toBe(204);
  expect((await ella.cambiar('/contrasena', { contrasena: NUEVA })).status).toBe(204);
});

it('ni restablecerla con su enlace, y después puede entrar', async () => {
  const secreto = await crearEnlace(api.aplicacion, api.usuaria.id, 'recuperar_contrasena');
  await agotarLosIntentosDesdeFuera();

  const codigo = codigoDe(api.usuaria, api.ahora);
  const nueva = { secreto, codigo, contrasena: NUEVA };
  expect((await api.navegador().enviar('/contrasena/restablecer', nueva)).status).toBe(204);
  expect((await api.enviar('/acceso/entrar', datos(NUEVA))).status).toBe(200);
});

it('en un navegador nuevo, con el ataque repartido en marcha, restablecerla la deja entrar', async () => {
  await atacarDesdeMuchosSitios(60);
  const ella = api.navegador();
  expect((await ella.enviar('/entrar', datos(CONTRASENA))).status).toBe(429);

  const secreto = await crearEnlace(api.aplicacion, api.usuaria.id, 'recuperar_contrasena');
  const nueva = { secreto, codigo: codigoDe(api.usuaria, api.ahora), contrasena: NUEVA };
  expect((await ella.enviar('/contrasena/restablecer', nueva)).status).toBe(204);

  expect((await ella.enviar('/entrar', datos(NUEVA))).body).toEqual({ siguiente: 'codigo' });
  api.pasar(MINUTO);
  const codigo = codigoDe(api.usuaria, api.ahora);
  expect((await ella.enviar('/codigo', { codigo, confiar: false })).status).toBe(204);
});

it('al quinto fallo al identificarse se cierra esa sesión, y las demás siguen', async () => {
  const ella = await api.entrarDelTodo();
  const intruso = await api.entrarOtraVez();
  const bueno = codigoDe(api.usuaria, api.ahora);
  for (let i = 0; i < 4; i += 1) {
    expect((await identificar(intruso, MALA, bueno)).body.codigo).toBe('IDENTIFICACION_NO_VALIDA');
  }

  expect((await identificar(intruso, MALA, bueno)).body.codigo).toBe('SESION_CERRADA');

  expect((await intruso.leer('/sesion')).body.codigo).toBe('SESION_CERRADA');
  api.pasar(MINUTO);
  const codigo = codigoDe(api.usuaria, api.ahora);
  expect((await identificar(ella, CONTRASENA, codigo)).status).toBe(204);
});

it('aunque se prueben a la vez, no pasan de cinco', async () => {
  const intruso = await api.entrarDelTodo();
  const malo = otroCodigo(codigoDe(api.usuaria, api.ahora));

  const respuestas = await Promise.all(
    Array.from({ length: 12 }, () => identificar(intruso, MALA, malo)),
  );

  const comprobadas = respuestas.filter(
    ({ body }) => body.codigo === 'IDENTIFICACION_NO_VALIDA' || body.codigo === 'SESION_CERRADA',
  );
  expect(comprobadas.length).toBeLessThanOrEqual(5);
  expect((await intruso.leer('/sesion')).status).toBe(401);
});

it('pedir otro enlace no da más intentos para restablecer', async () => {
  const malo = otroCodigo(codigoDe(api.usuaria, api.ahora));
  const restablecer = async () => {
    const secreto = await crearEnlace(api.aplicacion, api.usuaria.id, 'recuperar_contrasena');
    const nueva = { secreto, codigo: malo, contrasena: NUEVA };
    return (await api.navegador().enviar('/contrasena/restablecer', nueva)).status;
  };
  for (let i = 0; i < 5; i += 1) expect(await restablecer()).toBe(401);

  expect(await restablecer()).toBe(429);
});
