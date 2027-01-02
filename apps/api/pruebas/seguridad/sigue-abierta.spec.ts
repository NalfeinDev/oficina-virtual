import { expect, it } from 'vitest';

import { prepararApiConBase } from '../apoyo/api-con-base.js';

const DIA = 24 * 60 * 60_000;

const api = prepararApiConBase();

it('dice que sigue abierta sin contar nada más', async () => {
  const ella = await api.entrarDelTodo();

  const respuesta = await ella.leer('/sesion/sigue-abierta');

  expect(respuesta.status).toBe(204);
  expect(respuesta.text).toBe('');
  expect(respuesta.headers['cache-control']).toContain('no-store');
});

it('sin cookie, o cerrada desde otro sitio, responde 401 y dice cuál es', async () => {
  const perdido = await api.entrarDelTodo();
  const ella = await api.entrarOtraVez();
  expect((await ella.borrar('/sesiones')).status).toBe(204);

  expect((await api.navegador().leer('/sesion/sigue-abierta')).body.codigo).toBe('SIN_SESION');
  expect((await perdido.leer('/sesion/sigue-abierta')).body.codigo).toBe('SESION_CERRADA');
  expect((await ella.leer('/sesion/sigue-abierta')).status).toBe(204);
});

it('preguntarlo no alarga la sesión: a los siete días sin uso caduca igual', async () => {
  const ella = await api.entrarDelTodo();
  for (let dia = 1; dia < 7; dia += 1) {
    api.pasar(DIA);
    expect((await ella.leer('/sesion/sigue-abierta')).status).toBe(204);
  }

  api.pasar(DIA);
  expect((await ella.leer('/sesion/sigue-abierta')).body.codigo).toBe('SIN_SESION');
});
