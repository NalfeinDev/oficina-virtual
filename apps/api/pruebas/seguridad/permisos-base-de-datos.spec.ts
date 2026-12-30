import type { Client } from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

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

  beforeEach(() => migraciones.query('TRUNCATE prueba_permisos'));

  afterAll(async () => {
    await migraciones.query('DROP TABLE prueba_permisos');
    await Promise.all([app.end(), migraciones.end()]);
  });

  it('oficina_app lee y escribe en las tablas que crea oficina_migraciones', async () => {
    await app.query("INSERT INTO prueba_permisos VALUES (1, 'uno'), (2, 'dos')");
    await app.query("UPDATE prueba_permisos SET texto = 'cambiado' WHERE id = 1");
    await app.query('DELETE FROM prueba_permisos WHERE id = 2');

    const { rows } = await app.query('SELECT id, texto FROM prueba_permisos');
    expect(rows).toEqual([{ id: 1, texto: 'cambiado' }]);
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

  it('oficina_app solo puede conectarse a su base', async () => {
    await expect(conectarComo('oficina_app', { database: 'postgres' })).rejects.toMatchObject({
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
