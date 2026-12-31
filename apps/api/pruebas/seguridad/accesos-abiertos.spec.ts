import { randomUUID } from 'node:crypto';

import { expect, it } from 'vitest';

import { prepararApiConBase } from '../apoyo/api-con-base.js';
import type { Navegador } from '../apoyo/navegador.js';

const DIA = 24 * 60 * 60_000;

const api = prepararApiConBase();

const listar = async (navegador: Navegador, que: string) =>
  (await navegador.leer(`/${que}`)).body.elementos;

async function entrarComoOtra(): Promise<Navegador> {
  const propia = api.usuaria;
  api.usuaria = await api.crearOtraUsuaria();
  const navegador = await api.entrarDelTodo({ confiar: true });
  api.usuaria = propia;
  return navegador;
}

it('la lista enseña solo las suyas y marca la actual', async () => {
  await entrarComoOtra();
  await api.entrarDelTodo();
  const este = await api.entrarOtraVez();

  const sesiones = await listar(este, 'sesiones');

  expect(sesiones).toHaveLength(2);
  expect(sesiones[0]).toEqual({
    id: expect.any(String),
    dispositivo: 'Safari en iPhone',
    creadaEn: api.ahora.toISOString(),
    ultimoUsoEn: api.ahora.toISOString(),
    esLaActual: true,
  });
  expect(sesiones[1].esLaActual).toBe(false);
});

it('una sesión de 7 días sin usar ya no sale', async () => {
  await api.entrarDelTodo();
  api.pasar(7 * DIA);

  expect(await listar(await api.entrarDelTodo(), 'sesiones')).toHaveLength(1);
});

it('cierra otra, que cae en su siguiente petición, y repetirlo responde 404', async () => {
  const otra = await api.entrarDelTodo();
  const este = await api.entrarOtraVez();
  const [, { id }] = await listar(este, 'sesiones');

  expect((await este.borrar(`/sesiones/${id}`)).status).toBe(204);

  expect((await otra.leer('/sesion')).status).toBe(401);
  expect((await este.leer('/sesion')).status).toBe(200);
  expect((await este.borrar(`/sesiones/${id}`)).body.codigo).toBe('NO_ENCONTRADO');
});

it('puede cerrar la propia, y se quita la cookie', async () => {
  const este = await api.entrarDelTodo();
  const [{ id }] = await listar(este, 'sesiones');

  await este.borrar(`/sesiones/${id}`);

  expect(este.cookies['__Host-sesion']).toBe('');
});

it('cierra todas las demás, también si se pide dos veces a la vez', async () => {
  const otra = await api.entrarDelTodo();
  const este = await api.entrarOtraVez();

  const respuestas = await Promise.all([este.borrar('/sesiones'), este.borrar('/sesiones')]);

  expect(respuestas.map(({ status }) => status)).toEqual([204, 204]);
  expect((await otra.leer('/sesion')).status).toBe(401);
  expect(await listar(este, 'sesiones')).toHaveLength(1);
});

it.each(['sesiones', 'dispositivos'])(
  'en %s, lo ajeno responde 404 igual que lo que no existe, y un id mal escrito 400',
  async (que) => {
    const otra = await entrarComoOtra();
    const [{ id }] = await listar(otra, que);
    const este = await api.entrarDelTodo();

    expect((await este.borrar(`/${que}/${id}`)).status).toBe(404);
    expect((await este.borrar(`/${que}/${randomUUID()}`)).status).toBe(404);
    expect((await este.borrar(`/${que}/1`)).status).toBe(400);
    expect(await listar(otra, que)).toHaveLength(1);
  },
);

it('olvidar un dispositivo hace que vuelva a pedir el código', async () => {
  const este = await api.entrarDelTodo({ confiar: true });
  const [{ id, nombre }] = await listar(este, 'dispositivos');
  expect(nombre).toBe('Safari en iPhone');

  expect((await este.borrar(`/dispositivos/${id}`)).status).toBe(204);

  expect(await listar(este, 'dispositivos')).toEqual([]);
  const datos = { correo: api.usuaria.correo, contrasena: 'cuatro patos en bicicleta' };
  expect((await este.enviar('/entrar', datos)).body).toEqual({ siguiente: 'codigo' });
});

it('salir cierra la sesión en el servidor, y salir otra vez no rompe nada', async () => {
  const este = await api.entrarDelTodo();
  const copia = api.navegador();
  copia.cookies = { ...este.cookies };

  const respuestas = await Promise.all([este.enviar('/salir'), copia.enviar('/salir')]);

  expect(respuestas.every(({ status }) => [204, 401].includes(status))).toBe(true);
  expect(este.cookies['__Host-sesion']).toBe('');
  copia.cookies['__Host-sesion'] = 'la-de-antes';
  expect((await copia.enviar('/salir')).body.codigo).toBe('SIN_SESION');
  expect(await api.contar('sesiones')).toBe(0);
});

it('cada cierre queda en la auditoría', async () => {
  const este = await api.entrarDelTodo({ confiar: true });
  const [{ id }] = await listar(este, 'dispositivos');
  await este.borrar(`/dispositivos/${id}`);
  await este.borrar('/sesiones');
  await este.enviar('/salir');

  const { rows } = await api.base.query<{ accion: string }>(
    'SELECT accion FROM auditoria ORDER BY creado_en, id',
  );
  expect(rows.slice(-3).map(({ accion }) => accion)).toEqual([
    'olvidar_dispositivo',
    'cerrar_sesion',
    'salir',
  ]);
});

it.each(['sesiones', 'dispositivos'])(
  '%s: de 10 en 10, sin repetir ni perder ninguno aunque sean del mismo momento',
  async (que) => {
    const este = await api.entrarDelTodo({ confiar: true });
    await api.base.query(
      `INSERT INTO sesiones (id, usuaria_id, identificador_hash, dispositivo, creado_en, ultimo_uso_en, caduca_en)
       SELECT gen_random_uuid(), usuaria_id, encode(sha256(n::text::bytea), 'hex'), dispositivo, creado_en, ultimo_uso_en, caduca_en
       FROM sesiones, generate_series(1, 10) AS n`,
    );
    await api.base.query(
      `INSERT INTO dispositivos_confianza (id, usuaria_id, identificador_hash, nombre, creado_en, caduca_en)
       SELECT gen_random_uuid(), usuaria_id, encode(sha256(n::text::bytea), 'hex'), nombre, creado_en, caduca_en
       FROM dispositivos_confianza, generate_series(1, 10) AS n`,
    );

    const paginas = [];
    for (const pagina of [1, 2, 3]) {
      paginas.push((await este.leer(`/${que}?pagina=${pagina}`)).body);
    }

    expect(paginas.map(({ elementos }) => elementos.length)).toEqual([10, 1, 0]);
    expect(paginas[2]).toMatchObject({ pagina: 3, totalElementos: 11, totalPaginas: 2 });
    const ids = paginas.flatMap(({ elementos }) => elementos.map(({ id }: { id: string }) => id));
    expect(new Set(ids).size).toBe(11);
    expect((await este.leer(`/${que}?pagina=0`)).status).toBe(400);
  },
);
