import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { ContrasenasFiltradasService } from '../../src/infraestructura/contrasenas-filtradas/contrasenas-filtradas.service.js';
import { prepararApiConBase } from '../apoyo/api-con-base.js';
import type { Navegador } from '../apoyo/navegador.js';
import { codigoDe, CONTRASENA } from '../fabricas/usuaria.js';

const NUEVA = 'siete barcos de papel';
const DIA = 24 * 60 * 60_000;
const MEDIO_MINUTO = 30_000;
const AVISO = 'Has entrado desde un dispositivo nuevo';

const api = prepararApiConBase();

beforeEach(() => {
  vi.spyOn(
    api.aplicacion.get(ContrasenasFiltradasService, { strict: false }),
    'estaFiltrada',
  ).mockResolvedValue(false);
});

afterEach(() => vi.restoreAllMocks());

async function volverAEntrar(navegador: Navegador, contrasena = CONTRASENA): Promise<string[]> {
  await api.leerCartas();
  api.buzon.cartas.length = 0;
  api.pasar(MEDIO_MINUTO);
  const datos = { correo: api.usuaria.correo, contrasena };
  expect((await navegador.enviar('/entrar', datos)).body).toEqual({ siguiente: 'codigo' });
  const codigo = codigoDe(api.usuaria, api.ahora);
  expect((await navegador.enviar('/codigo', { codigo, confiar: false })).status).toBe(204);
  return (await api.leerCartas()).map(({ asunto }) => asunto);
}

function soloConocido(navegador: Navegador): Navegador {
  const copia = api.navegador();
  copia.cookies = { '__Host-conocido': navegador.cookies['__Host-conocido'] ?? '' };
  return copia;
}

it('el mismo navegador avisa una vez; otro distinto, también la suya', async () => {
  const navegador = await api.entrarDelTodo();
  expect((await api.leerCartas()).map(({ asunto }) => asunto)).toEqual([AVISO]);

  expect(await volverAEntrar(navegador)).toEqual([]);
  expect(await volverAEntrar(api.navegador())).toEqual([AVISO]);
});

it('esa cookie no abre nada ni quita ningún paso', async () => {
  const copia = soloConocido(await api.entrarDelTodo());
  const valor = copia.cookies['__Host-conocido'] ?? '';

  expect((await copia.leer('/sesion')).status).toBe(401);
  expect((await copia.enviar('/codigo', { codigo: '123456', confiar: false })).status).toBe(401);
  copia.cookies['__Host-sesion'] = valor;
  copia.cookies['__Host-dispositivo'] = valor;
  copia.cookies['__Host-paso'] = valor;
  expect((await copia.leer('/sesion')).status).toBe(401);
  expect((await copia.enviar('/codigo', { codigo: '123456', confiar: false })).status).toBe(401);
  const datos = { correo: api.usuaria.correo, contrasena: CONTRASENA };
  expect((await copia.enviar('/entrar', datos)).body).toEqual({ siguiente: 'codigo' });
});

it('en la base solo está su hash', async () => {
  const navegador = await api.entrarDelTodo();

  const { rows } = await api.base.query('SELECT * FROM dispositivos_conocidos');
  expect(rows).toHaveLength(1);
  expect(JSON.stringify(rows)).not.toContain(navegador.cookies['__Host-conocido']);
});

it('caduca al año sin uso, y cada entrada vuelve a empezar la cuenta', async () => {
  const navegador = await api.entrarDelTodo();
  api.pasar(300 * DIA);
  expect(await volverAEntrar(navegador)).toEqual([]);
  api.pasar(365 * DIA - MEDIO_MINUTO - 1);
  expect(await volverAEntrar(navegador)).toEqual([]);

  api.pasar(365 * DIA - MEDIO_MINUTO);
  expect(await volverAEntrar(navegador)).toEqual([AVISO]);
  expect(await api.contar('dispositivos_conocidos')).toBe(1);
});

it('la de otra usuaria no evita el aviso', async () => {
  const propia = api.usuaria;
  api.usuaria = await api.crearOtraUsuaria();
  const ajeno = soloConocido(await api.entrarDelTodo());
  api.usuaria = propia;

  expect(await volverAEntrar(ajeno)).toEqual([AVISO]);
});

it('al cambiar la contraseña se olvidan, también la de quien la cambia', async () => {
  const otro = await api.entrarDelTodo();
  const este = await api.entrarOtraVez();

  expect((await este.cambiar('/contrasena', { contrasena: NUEVA })).status).toBe(204);

  expect(este.cookies['__Host-conocido']).toBe('');
  expect(await api.contar('dispositivos_conocidos')).toBe(0);
  expect(await volverAEntrar(otro, NUEVA)).toEqual([AVISO]);
});

it('al olvidar un dispositivo se olvida solo ese navegador', async () => {
  const otro = await api.entrarDelTodo({ confiar: true });
  const sinConfianza = await api.entrarOtraVez();
  const este = await api.entrarOtraVez({ confiar: true });
  const dispositivos = (await este.leer('/dispositivos')).body.elementos;
  const { id } = dispositivos.find(({ esEste }: { esEste: boolean }) => !esEste);

  await este.borrar(`/dispositivos/${id}`);

  expect(await volverAEntrar(soloConocido(este))).toEqual([]);
  expect(await volverAEntrar(sinConfianza)).toEqual([]);
  expect(await volverAEntrar(otro)).toEqual([AVISO]);
});

it('un navegador que confió dos veces se sigue conociendo al olvidar la primera', async () => {
  const navegador = await api.entrarDelTodo({ confiar: true });
  const [{ id }] = (await navegador.leer('/dispositivos')).body.elementos;
  const este = soloConocido(navegador);
  api.pasar(MEDIO_MINUTO);
  await este.enviar('/entrar', { correo: api.usuaria.correo, contrasena: CONTRASENA });
  await este.enviar('/codigo', { codigo: codigoDe(api.usuaria, api.ahora), confiar: true });

  expect((await este.borrar(`/dispositivos/${id}`)).status).toBe(204);

  expect(await volverAEntrar(soloConocido(este))).toEqual([]);
});
