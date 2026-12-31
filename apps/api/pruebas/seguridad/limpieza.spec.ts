import { createHash } from 'node:crypto';

import { beforeEach, expect, it } from 'vitest';

import { LimpiezaService } from '../../src/modulos/acceso/limpieza.service.js';
import { prepararApiConBase } from '../apoyo/api-con-base.js';

const DIA = 24 * 60 * 60 * 1000;
const SEGUNDO = 1000;

const api = prepararApiConBase();
let limpiar: () => Promise<void>;

beforeEach(() => {
  const servicio = api.aplicacion.get(LimpiezaService, { strict: false });
  limpiar = () => servicio.limpiar();
});

const resumir = (clave: string) => createHash('sha256').update(clave).digest('hex');

async function apuntar(clave: string, haceMs: number, esperaMs?: number): Promise<void> {
  const ahora = api.ahora.getTime();
  await api.base.query(
    `INSERT INTO intentos_acceso (tipo, clave_hash, fallos, actualizado_en, siguiente_intento_en)
     VALUES ('cuenta', $1, 9, $2, $3)`,
    [
      resumir(clave),
      new Date(ahora - haceMs),
      esperaMs === undefined ? null : new Date(ahora + esperaMs),
    ],
  );
}

async function leerClaves(): Promise<string[]> {
  const { rows } = await api.base.query<{ clave_hash: string }>(
    'SELECT clave_hash FROM intentos_acceso',
  );
  return rows.map(({ clave_hash: clave }) => clave);
}

it('solo borra intentos sin espera activa y con más de 24 horas sin fallos', async () => {
  await apuntar('justo 24 horas', DIA);
  await apuntar('reciente', SEGUNDO);
  await apuntar('vieja con espera activa', DIA * 2, SEGUNDO);
  await apuntar('vieja con espera cumplida', DIA * 2, 0);
  await apuntar('vieja sin espera', DIA + SEGUNDO);

  await limpiar();

  const quedan = ['justo 24 horas', 'reciente', 'vieja con espera activa'];
  expect(new Set(await leerClaves())).toEqual(new Set(quedan.map(resumir)));
});

it('limpiar no perdona una espera: tras 5 fallos sigue habiendo que esperar', async () => {
  const datos = { correo: api.usuaria.correo, contrasena: 'cinco patos en bicicleta' };
  for (let i = 0; i < 5; i += 1) await api.enviar('/acceso/entrar', datos);

  await limpiar();

  expect((await api.enviar('/acceso/entrar', datos)).status).toBe(429);
});

it('borra también la auditoría de más de 90 días, y repetirla no falla', async () => {
  await api.base.query(
    `INSERT INTO auditoria (accion, resultado, creado_en)
     VALUES ('entrar', 'correcto', now() - interval '91 days'), ('salir', 'correcto', now())`,
  );

  await limpiar();
  await limpiar();

  const { rows } = await api.base.query('SELECT accion FROM auditoria');
  expect(rows).toEqual([{ accion: 'salir' }]);
});
