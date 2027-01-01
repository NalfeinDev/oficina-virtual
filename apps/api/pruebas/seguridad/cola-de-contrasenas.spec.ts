import { expect, it } from 'vitest';

import { ContrasenasService } from '../../src/modulos/acceso/contrasenas.service.js';
import { prepararApiConBase } from '../apoyo/api-con-base.js';
import { codigoDe, CONTRASENA } from '../fabricas/usuaria.js';

const MALA = 'cinco patos en bicicleta';
const MINUTO = 60_000;
const LOS_QUE_CABEN = 22;
const PREGUNTAS_A_LA_VEZ = 12;

const api = prepararApiConBase();

const entrar = (correo: string, ip: string) =>
  api.enviar('/acceso/entrar', { correo, contrasena: MALA }, { ip });

function llenarLaCola(): Promise<unknown> {
  const contrasenas = api.aplicacion.get(ContrasenasService, { strict: false });
  return Promise.all(
    Array.from({ length: LOS_QUE_CABEN }, (_, i) =>
      contrasenas.comprobar(MALA, undefined, { ip: `198.51.100.${i}`, cola: 'desconocidos' }),
    ),
  );
}

it('desde un sitio caben cinco a la vez: los demás se rechazan enseguida, sin contar', async () => {
  const respuestas = await Promise.all(
    Array.from({ length: PREGUNTAS_A_LA_VEZ }, (_, i) =>
      entrar(`nadie${i}@ejemplo.test`, '203.0.113.1'),
    ),
  );

  const ocupadas = respuestas.filter(({ status }) => status === 503);
  expect(ocupadas.length).toBeGreaterThan(0);
  expect(ocupadas[0]?.body).toMatchObject({
    codigo: 'SERVICIO_OCUPADO',
    mensaje: expect.stringContaining('en un momento'),
  });
  const { rows } = await api.base.query("SELECT fallos FROM intentos_acceso WHERE tipo = 'ip'");
  expect(rows).toEqual([{ fallos: PREGUNTAS_A_LA_VEZ - ocupadas.length }]);
});

it('con la cola llena, a quien llega se le dice, y ella sigue trabajando', async () => {
  const ella = await api.entrarDelTodo();
  api.pasar(MINUTO);
  const cola = llenarLaCola();

  expect((await entrar('nadie@ejemplo.test', '203.0.113.2')).status).toBe(503);
  const datos = { contrasena: CONTRASENA, codigo: codigoDe(api.usuaria, api.ahora) };
  expect((await ella.enviar('/identificar-de-nuevo', datos)).status).toBe(204);
  const entrada = { correo: api.usuaria.correo, contrasena: CONTRASENA };
  expect((await ella.enviar('/entrar', entrada)).body).toEqual({ siguiente: 'codigo' });

  await cola;
  expect((await entrar('nadie@ejemplo.test', '203.0.113.2')).status).toBe(401);
});
