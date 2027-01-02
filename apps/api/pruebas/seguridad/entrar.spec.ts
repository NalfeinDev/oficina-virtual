import { afterEach, expect, it, vi } from 'vitest';

import { prepararApiConBase } from '../apoyo/api-con-base.js';
import { CONTRASENA } from '../fabricas/usuaria.js';

const MALA = 'cinco patos en bicicleta';
const SEGUNDO = 1000;
const MINUTO = 60_000;
const DIA = 24 * 60 * MINUTO;

const api = prepararApiConBase();

afterEach(() => vi.restoreAllMocks());

const entrar = (contrasena: string, correo = api.usuaria.correo, ip?: string) =>
  api.enviar('/acceso/entrar', { correo, contrasena }, ip ? { ip } : {});

async function fallarVeces(veces: number, correo?: string, ip?: string) {
  for (let i = 0; i < veces; i += 1) {
    expect((await entrar(MALA, correo, ip)).status).toBe(401);
  }
}

async function leerFallos(tipo: string): Promise<number[]> {
  const { rows } = await api.base.query<{ fallos: number }>(
    'SELECT fallos FROM intentos_acceso WHERE tipo::text = $1 ORDER BY fallos',
    [tipo],
  );
  return rows.map(({ fallos }) => fallos);
}

function empezarOtroMinutoDePeticiones(): void {
  vi.spyOn(Date, 'now').mockReturnValue(Date.now() + MINUTO);
}

const contarSesiones = async () => (await api.base.query('SELECT 1 FROM sesiones')).rowCount;

async function recorrer(correo: string) {
  const respuestas = [];
  for (let i = 0; i < 6; i += 1) {
    const { status, body } = await entrar(MALA, correo);
    respuestas.push({ status, ...body, peticionId: undefined });
  }
  return respuestas;
}

async function medir(correo: string) {
  const tiempos: number[] = [];
  for (let i = 0; i < 4; i += 1) {
    const inicio = performance.now();
    await entrar(MALA, correo);
    tiempos.push(performance.now() - inicio);
  }
  return Math.min(...tiempos);
}

it('con la contraseña correcta pide el código y todavía no hay sesión', async () => {
  const respuesta = await entrar(CONTRASENA);

  expect(respuesta.status).toBe(200);
  expect(respuesta.body).toEqual({ siguiente: 'codigo' });
  expect(String(respuesta.headers['set-cookie'])).not.toContain('__Host-sesion');
  expect(await contarSesiones()).toBe(0);
});

it('en la base solo hay un hash Argon2id, y dos contraseñas iguales dan hashes distintos', async () => {
  await api.crearOtraUsuaria();

  const { rows } = await api.base.query<{ contrasena_hash: string }>(
    'SELECT contrasena_hash FROM usuarias',
  );

  expect(rows).toHaveLength(2);
  expect(rows[0]).not.toEqual(rows[1]);
  for (const { contrasena_hash } of rows) {
    expect(contrasena_hash).toMatch(/^\$argon2id\$v=19\$m=65536,t=3,p=1\$/);
  }
});

it.each([
  ['sin contraseña', { contrasena: '' }, 'contrasena'],
  ['sin correo', { correo: '' }, 'correo'],
  ['con un carácter nulo en el correo', { correo: 've\u0000ra@ejemplo.test' }, 'correo'],
  ['con 129 caracteres', { contrasena: 'a'.repeat(129) }, 'contrasena'],
])('%s responde 400, señala el campo y no cuenta como intento', async (_caso, datos, campo) => {
  const respuesta = await api.enviar('/acceso/entrar', {
    correo: api.usuaria.correo,
    contrasena: CONTRASENA,
    ...datos,
  });

  expect(respuesta.status).toBe(400);
  expect(Object.keys(respuesta.body.campos)).toEqual([campo]);
  expect(await leerFallos('cuenta')).toEqual([]);
});

it('no admite campos de más', async () => {
  const datos = { correo: api.usuaria.correo, contrasena: CONTRASENA, usuariaId: api.usuaria.id };

  expect((await api.enviar('/acceso/entrar', datos)).status).toBe(400);
});

it('con mayúsculas o espacios es la misma cuenta y el mismo contador', async () => {
  const { correo } = api.usuaria;

  expect((await entrar(CONTRASENA, `  ${correo.toUpperCase()} `)).status).toBe(200);
  await fallarVeces(3, correo);
  await fallarVeces(2, ` ${correo.toUpperCase()}`);
  expect((await entrar(CONTRASENA)).status).toBe(429);
});

it('un correo que no existe responde igual y llega a la misma espera', async () => {
  const real = await recorrer(api.usuaria.correo);

  expect(real.at(-1)).toMatchObject({ status: 429, esperaEnSegundos: 30 });
  expect(await recorrer('nadie@ejemplo.test')).toEqual(real);
});

it('un correo que no existe tarda parecido a uno real', async () => {
  const proporcion = (await medir('nadie@ejemplo.test')) / (await medir(api.usuaria.correo));

  expect(proporcion).toBeGreaterThan(0.5);
  expect(proporcion).toBeLessThan(2);
});

it('las esperas crecen, dejan probar al cumplirse y nunca son permanentes', async () => {
  await fallarVeces(5);
  for (const segundos of [30, 60, 120, 240, 480, 900, 900]) {
    empezarOtroMinutoDePeticiones();
    const respuesta = await entrar(CONTRASENA);
    expect(respuesta.status).toBe(429);
    expect(respuesta.body.esperaEnSegundos).toBe(segundos);
    api.pasar(segundos * 1000 - 1);
    expect((await entrar(CONTRASENA)).status).toBe(429);
    api.pasar(1);
    await fallarVeces(1);
  }

  api.pasar(900_000);
  expect((await entrar(CONTRASENA)).status).toBe(200);
});

it('tras 24 horas sin fallos se empieza de cero', async () => {
  await fallarVeces(4);
  api.pasar(DIA);
  await fallarVeces(4);

  expect(await leerFallos('cuenta_origen')).toEqual([4]);
});

it('20 fallos desde una IP, de cinco en cinco a la vez, cuentan 20, y el siguiente espera', async () => {
  for (let tanda = 0; tanda < 4; tanda += 1) {
    const correos = Array.from({ length: 5 }, (_, i) => `nadie${tanda}-${i}@ejemplo.test`);
    const respuestas = await Promise.all(correos.map((correo) => entrar(MALA, correo)));
    expect(respuestas.map(({ status }) => status)).toEqual(correos.map(() => 401));
  }

  expect(await leerFallos('ip')).toEqual([20]);
  expect((await entrar(CONTRASENA)).status).toBe(429);
});

it('de 20 intentos a la vez desde un sitio contra una cuenta solo se comprueban 5', async () => {
  const respuestas = await Promise.all(Array.from({ length: 20 }, () => entrar(MALA)));

  const estados = respuestas.map(({ status }) => status);
  expect(estados.filter((estado) => estado === 401)).toHaveLength(5);
  expect(estados.filter((estado) => estado === 429)).toHaveLength(15);
  expect(await leerFallos('cuenta_origen')).toEqual([5]);
});

it('la IP espera aunque se cambie de cuenta, y en IPv6 cuenta el bloque /64 y no más', async () => {
  for (let i = 0; i < 20; i += 1) {
    await entrar(MALA, `nadie${i}@ejemplo.test`, `2001:db8:0:1:${i + 1}::1`);
  }

  empezarOtroMinutoDePeticiones();
  api.pasar(SEGUNDO);
  const vecina = await entrar(CONTRASENA, undefined, '2001:db8:0:1:ffff::1');
  expect(vecina.body).toMatchObject({ codigo: 'DEMASIADOS_INTENTOS', esperaEnSegundos: 29 });
  expect((await entrar(CONTRASENA, undefined, '2001:db8:0:2::1')).status).toBe(200);
});

it('en la base y en los registros no queda el correo, la IP ni la contraseña', async () => {
  await entrar(MALA, undefined, '203.0.113.99');
  await entrar(CONTRASENA, undefined, '203.0.113.99');

  const { rows: intentos } = await api.base.query('SELECT * FROM intentos_acceso');
  const { rows: auditoria } = await api.base.query('SELECT * FROM auditoria');
  const guardado = JSON.stringify([intentos, auditoria, api.lineas]);

  expect(intentos).toHaveLength(4);
  for (const dato of [api.usuaria.correo, '203.0.113.99', MALA, CONTRASENA]) {
    expect(guardado).not.toContain(dato);
  }
});

it('cada fallo queda en la auditoría con su petición', async () => {
  const { body } = await entrar(MALA);

  const { rows } = await api.base.query(
    'SELECT usuaria_id, accion, resultado, peticion_id FROM auditoria',
  );
  expect(rows).toEqual([
    {
      usuaria_id: api.usuaria.id,
      accion: 'entrar',
      resultado: 'fallido',
      peticion_id: body.peticionId,
    },
  ]);
});

it.each(['https://malo.test', ''])('desde el origen «%s» no se puede entrar', async (origen) => {
  const datos = { correo: api.usuaria.correo, contrasena: CONTRASENA };

  expect((await api.enviar('/acceso/entrar', datos, { origen })).status).toBe(403);
});
