import { afterEach, expect, it, vi } from 'vitest';

import { prepararApiConBase } from '../apoyo/api-con-base.js';
import { codigoDe, CONTRASENA } from '../fabricas/usuaria.js';

const MALA = 'cinco patos en bicicleta';
const QUINCE_MINUTOS = 15 * 60 * 1000;

const api = prepararApiConBase();

afterEach(() => vi.restoreAllMocks());

const leerAsuntos = async () => (await api.leerCartas()).map(({ asunto }) => asunto);

it('entrar con el código avisa del dispositivo, sin datos de más', async () => {
  await api.entrarDelTodo();

  const [carta, ...otras] = await api.leerCartas();
  expect(otras).toEqual([]);
  expect(carta?.para).toBe(api.usuaria.correo);
  expect(carta?.texto).toContain('Desde: Safari en iPhone');
  expect(carta?.texto).toContain('martes, 1 de diciembre de 2026, 11:00 (hora de Madrid)');
  for (const dato of [CONTRASENA, codigoDe(api.usuaria, api.ahora), api.usuaria.correo]) {
    expect(carta?.texto).not.toContain(dato);
  }
});

it('entrar desde un dispositivo de confianza no avisa', async () => {
  const navegador = await api.entrarDelTodo({ confiar: true });
  await api.leerCartas();
  api.buzon.cartas.length = 0;

  const datos = { correo: api.usuaria.correo, contrasena: CONTRASENA };
  expect((await navegador.enviar('/entrar', datos)).body).toEqual({ siguiente: 'oficina' });
  expect(await leerAsuntos()).toEqual([]);
});

it('diez fallos seguidos dan un solo aviso', async () => {
  const datos = { correo: api.usuaria.correo, contrasena: MALA };
  for (let i = 0; i < 10; i += 1) {
    expect((await api.enviar('/acceso/entrar', datos)).status).toBe(401);
    api.pasar(i < 4 ? 0 : QUINCE_MINUTOS);
  }

  expect(await leerAsuntos()).toEqual(['Varios intentos fallidos de entrar en tu oficina']);
});

it('diez fallos a la vez, también uno solo', async () => {
  const datos = { correo: api.usuaria.correo, contrasena: MALA };
  await Promise.all(Array.from({ length: 10 }, () => api.enviar('/acceso/entrar', datos)));

  expect(await leerAsuntos()).toHaveLength(1);
});

it('un correo que no existe no avisa a nadie', async () => {
  const datos = { correo: 'nadie@ejemplo.test', contrasena: MALA };
  for (let i = 0; i < 5; i += 1) await api.enviar('/acceso/entrar', datos);

  expect(await leerAsuntos()).toEqual([]);
});

it('si el correo tarda, la respuesta no espera', async () => {
  const { promise, resolve } = Promise.withResolvers<void>();
  vi.spyOn(api.buzon, 'enviar').mockReturnValue(promise);

  const navegador = await api.entrarDelTodo();
  expect((await navegador.leer('/sesion')).status).toBe(200);
  resolve();
});
