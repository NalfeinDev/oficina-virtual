import type { Client } from 'pg';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

import { conectarComo } from '../conexion.js';

const PERMISO_DENEGADO = '42501';
const FUNCION_INEXISTENTE = '42883';
const INSERTAR = "INSERT INTO auditoria (accion, resultado) VALUES ('entrar', 'correcto')";

describe('auditoría', () => {
  let app: Client;
  let migraciones: Client;

  beforeAll(async () => {
    app = await conectarComo('oficina_app');
    migraciones = await conectarComo('oficina_migraciones');
  });

  afterEach(() => migraciones.query('DELETE FROM auditoria'));

  afterAll(() => Promise.all([app.end(), migraciones.end()]));

  async function anotarHace(antiguedad: string): Promise<void> {
    await migraciones.query(
      `INSERT INTO auditoria (accion, resultado, creado_en)
       VALUES ('entrar', 'correcto', now() - $1::interval)`,
      [antiguedad],
    );
  }

  async function contarFilas(): Promise<number> {
    const { rows } = await migraciones.query<{ total: number }>(
      'SELECT count(*)::integer AS total FROM auditoria',
    );
    return rows[0]?.total ?? 0;
  }

  it('oficina_app añade filas y las lee', async () => {
    await app.query(INSERTAR);

    const { rows } = await app.query('SELECT accion, resultado FROM auditoria');
    expect(rows).toEqual([{ accion: 'entrar', resultado: 'correcto' }]);
  });

  it.each([
    "UPDATE auditoria SET resultado = 'fallido'",
    'DELETE FROM auditoria',
    'TRUNCATE auditoria',
    "INSERT INTO auditoria (accion, resultado, creado_en) VALUES ('entrar', 'correcto', '2020-01-01')",
  ])('oficina_app no puede ejecutar: %s', async (sentencia) => {
    await expect(app.query(sentencia)).rejects.toMatchObject({ code: PERMISO_DENEGADO });
  });

  it('la limpieza borra lo que pasa de 90 días y conserva lo demás', async () => {
    await anotarHace('91 days');
    await anotarHace('2160 hours 1 second');
    await anotarHace('2159 hours');
    await anotarHace('0');

    expect(await limpiar(app)).toBe(2);
    expect(await contarFilas()).toBe(2);
  });

  it('la limpieza conserva lo que cumple justo 90 días', async () => {
    await migraciones.query('BEGIN');
    await anotarHace('2160 hours');
    await anotarHace('2160 hours 0.000001 seconds');

    expect(await limpiar(migraciones)).toBe(1);
    await migraciones.query('COMMIT');
    expect(await contarFilas()).toBe(1);
  });

  it('limpiar dos veces no falla ni borra de más', async () => {
    await anotarHace('91 days');
    await anotarHace('1 day');

    expect(await limpiar(app)).toBe(1);
    expect(await limpiar(app)).toBe(0);
    expect(await contarFilas()).toBe(1);
  });

  it('la limpieza no acepta parámetros', async () => {
    await expect(app.query('SELECT public.limpiar_auditoria(1)')).rejects.toMatchObject({
      code: FUNCION_INEXISTENTE,
    });
  });

  it('cambiar la búsqueda de esquemas o la zona horaria no altera lo que se borra', async () => {
    await anotarHace('2159 hours');
    const manipulada = await conectarComo('oficina_app', {
      options: '-c search_path=pg_temp,public -c TimeZone=Pacific/Kiritimati',
    });

    expect(await limpiar(manipulada)).toBe(0);
    await manipulada.end();
    expect(await contarFilas()).toBe(1);
  });

  it('una tabla con el mismo nombre en otro esquema no engaña a la limpieza', async () => {
    await anotarHace('91 days');
    await migraciones.query('BEGIN');
    await migraciones.query('CREATE TEMP TABLE auditoria (LIKE public.auditoria)');
    await migraciones.query('CREATE SCHEMA enganio');
    await migraciones.query('CREATE TABLE enganio.auditoria (LIKE public.auditoria)');
    await migraciones.query('SET LOCAL search_path = pg_temp, enganio, public');

    expect(await limpiar(migraciones)).toBe(1);
    await migraciones.query('ROLLBACK');
  });

  it('la función es de otro propietario, con la búsqueda fija y cerrada al resto', async () => {
    const { rows } = await app.query(`
      SELECT pg_get_userbyid(proowner) AS propietario, prosecdef AS con_sus_permisos,
        proconfig AS configuracion, pronargs AS parametros, proacl::text AS permisos
      FROM pg_proc WHERE proname = 'limpiar_auditoria'`);

    expect(rows).toEqual([
      {
        propietario: 'oficina_migraciones',
        con_sus_permisos: true,
        configuracion: ['search_path=pg_catalog, pg_temp'],
        parametros: 0,
        permisos: '{oficina_migraciones=X/oficina_migraciones,oficina_app=X/oficina_migraciones}',
      },
    ]);
  });

  it.each([
    'ALTER FUNCTION public.limpiar_auditoria() RESET search_path',
    'DROP FUNCTION public.limpiar_auditoria()',
    'CREATE OR REPLACE FUNCTION public.limpiar_auditoria() RETURNS integer LANGUAGE sql RETURN 0',
  ])('oficina_app no puede ejecutar: %s', async (sentencia) => {
    await expect(app.query(sentencia)).rejects.toMatchObject({ code: PERMISO_DENEGADO });
  });
});

async function limpiar(cliente: Client): Promise<number | undefined> {
  const { rows } = await cliente.query<{ borradas: number }>(
    'SELECT public.limpiar_auditoria() AS borradas',
  );
  return rows[0]?.borradas;
}
