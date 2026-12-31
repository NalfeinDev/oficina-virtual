import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { ContrasenasFiltradasService } from '../../src/infraestructura/contrasenas-filtradas/contrasenas-filtradas.service.js';
import { AuditoriaRepository } from '../../src/modulos/acceso/auditoria.repository.js';
import { prepararApiConBase } from '../apoyo/api-con-base.js';
import { crearEnlace } from '../fabricas/enlace.js';
import { codigoDe, CONTRASENA, otroCodigo } from '../fabricas/usuaria.js';

const NUEVA = 'siete barcos de papel';
const MINUTO = 60_000;
const MEDIO_MINUTO = 30_000;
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

async function recibirSecreto(): Promise<string> {
  expect((await pedir()).status).toBe(204);
  const carta = (await api.leerCartas()).findLast(({ texto }) => ENLACE.test(texto));
  return ENLACE.exec(carta?.texto ?? '')?.[1] ?? '';
}

const restablecer = (secreto: string, codigo = codigoDe(api.usuaria, api.ahora)) =>
  api.navegador().enviar('/contrasena/restablecer', { secreto, codigo, contrasena: NUEVA });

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

it('tres por hora y cuenta, se escriba como se escriba el correo', async () => {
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

it('diez por hora e IP, aunque cada vez sea otro correo', async () => {
  for (let i = 0; i < 10; i += 1) {
    expect((await pedir(`nadie${i}@ejemplo.test`)).status).toBe(204);
  }

  expect((await pedir('nadie10@ejemplo.test')).status).toBe(429);
});

it('pedir otro anula el anterior, y usado no vale', async () => {
  const primero = await recibirSecreto();
  const segundo = await recibirSecreto();

  expect((await restablecer(primero)).body.codigo).toBe('ENLACE_NO_VALIDO');
  expect((await restablecer(segundo)).status).toBe(204);
  api.pasar(MEDIO_MINUTO);
  expect((await restablecer(segundo)).body.codigo).toBe('ENLACE_NO_VALIDO');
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

it('un enlace de alta no sirve para restablecer', async () => {
  const secreto = await crearEnlace(api.aplicacion, api.usuaria.id, 'alta');

  expect((await restablecer(secreto)).body.codigo).toBe('ENLACE_NO_VALIDO');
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
