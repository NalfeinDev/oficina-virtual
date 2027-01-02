import type { Client } from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { conectarComo } from '../conexion.js';

const PERMISO_DENEGADO = '42501';
const CONTRASENA_INCORRECTA = '28P01';

describe('permisos de la base de datos', () => {
  let app: Client;
  let migraciones: Client;

  beforeAll(async () => {
    app = await conectarComo('oficina_app');
    migraciones = await conectarComo('oficina_migraciones');
    await migraciones.query('CREATE TABLE prueba_permisos (id int PRIMARY KEY, texto text)');
  });

  afterAll(async () => {
    await migraciones.query('DROP TABLE prueba_permisos');
    await Promise.all([app.end(), migraciones.end()]);
  });

  it('oficina_app no recibe ningún permiso en las tablas nuevas', async () => {
    await expect(app.query('SELECT * FROM prueba_permisos')).rejects.toMatchObject({
      code: PERMISO_DENEGADO,
    });
  });

  it('oficina_app tiene en cada tabla solo los permisos previstos', async () => {
    const { rows } = await app.query<{ tabla: string; permisos: string }>(`
      SELECT c.relname AS tabla, string_agg(p.permiso, ' ' ORDER BY p.orden) AS permisos
      FROM pg_class c
      CROSS JOIN unnest(ARRAY['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE', 'REFERENCES', 'TRIGGER'])
        WITH ORDINALITY AS p (permiso, orden)
      WHERE c.relnamespace = 'public'::regnamespace AND c.relkind = 'r'
        AND has_table_privilege('oficina_app', c.oid, p.permiso)
      GROUP BY c.relname`);

    expect(Object.fromEntries(rows.map(({ tabla, permisos }) => [tabla, permisos]))).toEqual({
      usuarias: 'SELECT INSERT UPDATE',
      sesiones: 'SELECT INSERT UPDATE DELETE',
      dispositivos_confianza: 'SELECT INSERT DELETE',
      dispositivos_conocidos: 'SELECT INSERT UPDATE DELETE',
      codigos_recuperacion: 'SELECT INSERT UPDATE DELETE',
      enlaces_un_uso: 'SELECT INSERT UPDATE DELETE',
      accesos_pendientes: 'SELECT INSERT UPDATE DELETE',
      intentos_acceso: 'SELECT INSERT UPDATE DELETE',
      auditoria: 'SELECT',
      tareas: 'SELECT INSERT UPDATE DELETE',
      palabras_aprendidas: 'SELECT INSERT UPDATE DELETE',
    });
  });

  it('oficina_app no ve el historial de migraciones', async () => {
    await expect(app.query('SELECT * FROM _prisma_migrations')).rejects.toMatchObject({
      code: PERMISO_DENEGADO,
    });
  });

  it.each([
    'CREATE TABLE intrusa (id int)',
    'CREATE TEMP TABLE intrusa (id int)',
    'ALTER TABLE prueba_permisos ADD COLUMN intrusa int',
    'DROP TABLE prueba_permisos',
    'TRUNCATE prueba_permisos',
    'CREATE SCHEMA intruso',
    'CREATE DATABASE intrusa',
    'CREATE ROLE intruso',
    'SET ROLE oficina_migraciones',
    'SET ROLE postgres',
  ])('oficina_app no puede ejecutar: %s', async (sentencia) => {
    await expect(app.query(sentencia)).rejects.toMatchObject({ code: PERMISO_DENEGADO });
  });

  it.each(['CREATE DATABASE intrusa', 'CREATE ROLE intruso'])(
    'oficina_migraciones no puede ejecutar: %s',
    async (sentencia) => {
      await expect(migraciones.query(sentencia)).rejects.toMatchObject({ code: PERMISO_DENEGADO });
    },
  );

  it('ninguno de los dos usuarios tiene privilegios de administración', async () => {
    const { rows } = await app.query(`
      SELECT rolname FROM pg_roles
      WHERE rolname LIKE 'oficina%'
        AND NOT (rolsuper OR rolcreatedb OR rolcreaterole OR rolreplication OR rolbypassrls)
      ORDER BY rolname`);

    expect(rows).toEqual([{ rolname: 'oficina_app' }, { rolname: 'oficina_migraciones' }]);
  });

  it.each(['postgres', 'oficina_sombra'])('oficina_app no puede entrar en %s', async (database) => {
    await expect(conectarComo('oficina_app', { database })).rejects.toMatchObject({
      code: PERMISO_DENEGADO,
    });
  });

  it('una contraseña incorrecta no entra', async () => {
    await expect(conectarComo('oficina_app', { password: 'inventada' })).rejects.toMatchObject({
      code: CONTRASENA_INCORRECTA,
    });
  });

  it('el superusuario no entra por la red, ni con la contraseña con la que se inicializó', async () => {
    await expect(conectarComo('oficina_migraciones', { user: 'postgres' })).rejects.toMatchObject({
      code: CONTRASENA_INCORRECTA,
    });
  });
});
