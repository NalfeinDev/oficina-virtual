import { setTimeout as esperar } from 'node:timers/promises';

import { afterEach, expect, it, vi } from 'vitest';

import { ContrasenasService } from '../../src/modulos/acceso/contrasenas.service.js';
import { SesionesService } from '../../src/modulos/acceso/sesiones.service.js';
import { prepararApiConBase } from '../apoyo/api-con-base.js';
import { leerCookiesNuevas } from '../apoyo/cookies.js';
import { codigoDe, CONTRASENA, type UsuariaDePruebas } from '../fabricas/usuaria.js';

const DIA = 24 * 60 * 60_000;
const MALA = 'cinco patos en bicicleta';
const MS_PARA_COLARSE = 1000;

const api = prepararApiConBase();

afterEach(() => vi.restoreAllMocks());

const entrar = (cookies: string[], contrasena = CONTRASENA, usuaria = api.usuaria) =>
  api.enviar('/acceso/entrar', { correo: usuaria.correo, contrasena }, { cookies });

async function confiar(usuaria: UsuariaDePruebas = api.usuaria, anteriores: string[] = []) {
  const { '__Host-paso': paso } = leerCookiesNuevas(await entrar([], CONTRASENA, usuaria));
  const respuesta = await api.enviar(
    '/acceso/codigo',
    { codigo: codigoDe(usuaria, api.ahora), confiar: true },
    { cookies: [`__Host-paso=${paso}`, ...anteriores] },
  );
  expect(respuesta.status).toBe(204);
  return `__Host-dispositivo=${leerCookiesNuevas(respuesta)['__Host-dispositivo']}`;
}

it('entra con la contraseña y sin código, pero sin quedar identificada para lo sensible', async () => {
  const respuesta = await entrar([await confiar()]);

  expect(respuesta.body).toEqual({ siguiente: 'oficina' });
  const { rows } = await api.base.query(
    'SELECT verificada_en FROM sesiones ORDER BY creado_en, id',
  );
  expect(rows).toEqual([{ verificada_en: api.ahora }, { verificada_en: null }]);
});

it('con solo esa cookie, sin la contraseña, no hay sesión ni datos', async () => {
  const dispositivo = await confiar();
  const valor = dispositivo.slice(dispositivo.indexOf('=') + 1);

  expect((await api.leer('/acceso/sesion', [dispositivo])).status).toBe(401);
  expect((await api.leer('/acceso/sesion', [`__Host-sesion=${valor}`])).status).toBe(401);
  const respuesta = await entrar([dispositivo], MALA);
  expect(respuesta.status).toBe(401);
  expect(leerCookiesNuevas(respuesta)).toEqual({});
});

it('una cookie inventada, o la de otra usuaria, no evita el código', async () => {
  const deOtra = await confiar(await api.crearOtraUsuaria());

  for (const cookie of ['__Host-dispositivo=inventada', deOtra]) {
    expect((await entrar([cookie])).body).toEqual({ siguiente: 'codigo' });
  }
});

it('vale justo antes de los 30 días y no al cumplirlos', async () => {
  const dispositivo = await confiar();

  api.pasar(30 * DIA - 1);
  expect((await entrar([dispositivo])).body).toEqual({ siguiente: 'oficina' });
  api.pasar(1);
  expect((await entrar([dispositivo])).body).toEqual({ siguiente: 'codigo' });
});

it('volver a confiar en el mismo no lo duplica, y la cookie anterior deja de valer', async () => {
  const primera = await confiar();
  api.pasar(30_000);
  const segunda = await confiar(api.usuaria, [primera]);

  const { rows } = await api.base.query(
    'SELECT nombre, identificador_hash FROM dispositivos_confianza',
  );
  expect(rows).toHaveLength(1);
  expect(JSON.stringify(rows)).not.toContain(segunda.slice(segunda.indexOf('=') + 1));
  expect((await entrar([primera])).body).toEqual({ siguiente: 'codigo' });
  expect((await entrar([segunda])).body).toEqual({ siguiente: 'oficina' });
});

it('los fallos de otros no la dejan fuera, y los suyos solo hacen esperar a ese dispositivo', async () => {
  const dispositivo = await confiar();
  api.pasar(30_000);
  const otro = await confiar();
  for (let i = 0; i < 5; i += 1) await entrar([], MALA);
  expect((await entrar([])).status).toBe(429);
  expect((await entrar([dispositivo])).body).toEqual({ siguiente: 'oficina' });

  for (let i = 0; i < 5; i += 1) expect((await entrar([dispositivo], MALA)).status).toBe(401);
  expect((await entrar([dispositivo])).status).toBe(429);
  expect((await entrar([otro])).body).toEqual({ siguiente: 'oficina' });
});

it('entrar desde un dispositivo de confianza no borra los fallos de la cuenta', async () => {
  const dispositivo = await confiar();
  for (let i = 0; i < 3; i += 1) await entrar([], MALA);

  await entrar([dispositivo]);

  const { rows } = await api.base.query("SELECT fallos FROM intentos_acceso WHERE tipo = 'cuenta'");
  expect(rows).toEqual([{ fallos: 3 }]);
});

it('si se olvida justo antes de abrir la sesión, espera su turno y no vuelve a valer', async () => {
  const ella = await api.entrarDelTodo({ confiar: true });
  const dispositivo = `__Host-dispositivo=${ella.cookies['__Host-dispositivo']}`;
  const { id } = (await ella.leer('/accesos')).body.elementos[0].confianza;
  const sesiones = api.aplicacion.get(SesionesService, { strict: false });
  const abrir = sesiones.abrir.bind(sesiones);
  let olvidando: ReturnType<typeof ella.borrar> | undefined;
  vi.spyOn(sesiones, 'abrir').mockImplementationOnce(async (...argumentos) => {
    olvidando = ella.borrar(`/dispositivos/${id}`);
    await Promise.race([olvidando, esperar(MS_PARA_COLARSE)]);
    return abrir(...argumentos);
  });

  expect((await entrar([dispositivo])).body).toEqual({ siguiente: 'oficina' });

  expect((await olvidando)?.status).toBe(204);
  expect(await api.contar('dispositivos_confianza')).toBe(0);
  expect((await entrar([dispositivo])).body).toEqual({ siguiente: 'codigo' });
});

it('si se olvida mientras se comprueba la contraseña, ya pide el código', async () => {
  const ella = await api.entrarDelTodo({ confiar: true });
  const { id } = (await ella.leer('/accesos')).body.elementos[0].confianza;
  const contrasenas = api.aplicacion.get(ContrasenasService, { strict: false });
  const comprobar = contrasenas.comprobar.bind(contrasenas);
  vi.spyOn(contrasenas, 'comprobar').mockImplementationOnce(async (...argumentos) => {
    expect((await ella.borrar(`/dispositivos/${id}`)).status).toBe(204);
    return comprobar(...argumentos);
  });

  const respuesta = await entrar([`__Host-dispositivo=${ella.cookies['__Host-dispositivo']}`]);

  expect(respuesta.body).toEqual({ siguiente: 'codigo' });
  expect(await api.contar('sesiones')).toBe(1);
});
