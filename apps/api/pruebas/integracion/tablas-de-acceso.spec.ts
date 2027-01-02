import type { Client } from 'pg';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { conectarComo } from '../conexion.js';

const NO_CUMPLE_LA_RESTRICCION = '23514';
const REPETIDO = '23505';
const HASH = 'a'.repeat(64);
const OTRO_HASH = 'b'.repeat(64);
const CORREO = 'vera@ejemplo.test';
const SU_CUENTA = `usuarias WHERE correo = '${CORREO}'`;
const CONTRASENA = '$argon2id$inventada';

describe('tablas de acceso', () => {
  let migraciones: Client;
  let usuariaId: string;

  beforeAll(async () => {
    migraciones = await conectarComo('oficina_migraciones');
  });

  beforeEach(async () => {
    await migraciones.query('BEGIN');
    usuariaId = await crearUsuaria(CORREO);
  });

  afterEach(() => migraciones.query('ROLLBACK'));

  afterAll(() => migraciones.end());

  async function crearUsuaria(correo: string, nombre = 'Vera'): Promise<string> {
    const { rows } = await migraciones.query<{ id: string }>(
      'INSERT INTO usuarias (correo, nombre) VALUES ($1, $2) RETURNING id',
      [correo, nombre],
    );
    return rows[0]?.id ?? '';
  }

  function crearEnlace(tipo: string, hash: string) {
    return migraciones.query<{ id: string }>(
      `INSERT INTO enlaces_un_uso (usuaria_id, tipo, identificador_hash, caduca_en)
       VALUES ($1, $2, $3, now() + interval '30 minutes') RETURNING id`,
      [usuariaId, tipo, hash],
    );
  }

  it('una usuaria recién creada tiene un id de versión 7, la zona de Madrid y el alta sin terminar', async () => {
    const { rows } = await migraciones.query(
      `SELECT uuid_extract_version(id) AS version, zona_horaria, contrasena_hash, totp_activado_en
       FROM usuarias WHERE id = $1`,
      [usuariaId],
    );

    expect(rows).toEqual([
      {
        version: 7,
        zona_horaria: 'Europe/Madrid',
        contrasena_hash: null,
        totp_activado_en: null,
      },
    ]);
  });

  it('no admite dos cuentas con el mismo correo', async () => {
    await expect(crearUsuaria(CORREO)).rejects.toMatchObject({ code: REPETIDO });
  });

  it.each(['', 'Leo@ejemplo.test', ' leo@ejemplo.test', 'leo@ejemplo.test ', 'leo', 'a@b@c'])(
    'rechaza el correo "%s"',
    async (correo) => {
      await expect(crearUsuaria(correo)).rejects.toMatchObject({ code: NO_CUMPLE_LA_RESTRICCION });
    },
  );

  it.each(['', '   ', 'a'.repeat(101)])('rechaza el nombre "%s"', async (nombre) => {
    await expect(crearUsuaria('leo@ejemplo.test', nombre)).rejects.toMatchObject({
      code: NO_CUMPLE_LA_RESTRICCION,
    });
  });

  it.each(['L', 'a'.repeat(100)])('admite el nombre "%s"', async (nombre) => {
    await expect(crearUsuaria('leo@ejemplo.test', nombre)).resolves.not.toBe('');
  });

  it.each([
    ['una contraseña que no es un hash', "contrasena_hash = 'secreta', pimienta_version = 1"],
    ['una contraseña sin versión de pimienta', `contrasena_hash = '${CONTRASENA}'`],
    ['una versión de pimienta sin contraseña', 'pimienta_version = 1'],
    ['activarse sin contraseña', String.raw`totp_cifrado = '\x01', totp_activado_en = now()`],
    [
      'activarse sin segundo factor',
      `contrasena_hash = '${CONTRASENA}', pimienta_version = 1, totp_activado_en = now()`,
    ],
  ])('una cuenta no admite %s', async (_caso, cambios) => {
    await expect(
      migraciones.query(`UPDATE usuarias SET ${cambios} WHERE id = '${usuariaId}'`),
    ).rejects.toMatchObject({
      code: NO_CUMPLE_LA_RESTRICCION,
    });
  });

  it('una cuenta se activa con contraseña y segundo factor', async () => {
    const { rowCount } = await migraciones.query(
      String.raw`UPDATE usuarias SET contrasena_hash = $1, pimienta_version = 1,
        totp_cifrado = '\x01', totp_activado_en = now() WHERE id = $2`,
      [CONTRASENA, usuariaId],
    );

    expect(rowCount).toBe(1);
  });

  it.each([
    ['sesiones', 'dispositivo'],
    ['dispositivos_confianza', 'nombre'],
  ])('en %s solo se guarda el hash del identificador, y una vez', async (tabla, nombre) => {
    const insertar = (hash: string) =>
      migraciones.query(
        `INSERT INTO ${tabla} (usuaria_id, identificador_hash, ${nombre}, caduca_en)
         VALUES ($1, $2, 'Safari en iPhone', now() + interval '30 days')`,
        [usuariaId, hash],
      );
    await insertar(HASH);

    await migraciones.query('SAVEPOINT antes');
    await expect(insertar(HASH)).rejects.toMatchObject({ code: REPETIDO });
    await migraciones.query('ROLLBACK TO antes');
    await expect(insertar('valor-de-la-cookie')).rejects.toMatchObject({
      code: NO_CUMPLE_LA_RESTRICCION,
    });
  });

  it.each([
    `INSERT INTO sesiones (usuaria_id, identificador_hash, dispositivo, caduca_en) SELECT id, '${HASH}', 'x', now() FROM ${SU_CUENTA}`,
    `INSERT INTO dispositivos_confianza (usuaria_id, identificador_hash, nombre, caduca_en) SELECT id, '${HASH}', 'x', now() FROM ${SU_CUENTA}`,
    `INSERT INTO enlaces_un_uso (usuaria_id, tipo, identificador_hash, caduca_en) SELECT id, 'alta', '${HASH}', now() FROM ${SU_CUENTA}`,
    `INSERT INTO enlaces_un_uso (usuaria_id, tipo, identificador_hash, caduca_en) SELECT id, 'alta', 'claro', now() + interval '1 day' FROM ${SU_CUENTA}`,
    `INSERT INTO accesos_pendientes (usuaria_id, tipo, identificador_hash, caduca_en) SELECT id, 'codigo', '${HASH}', now() FROM ${SU_CUENTA}`,
    `INSERT INTO accesos_pendientes (usuaria_id, tipo, identificador_hash, caduca_en) SELECT id, 'codigo', 'claro', now() + interval '1 day' FROM ${SU_CUENTA}`,
    `INSERT INTO accesos_pendientes (usuaria_id, tipo, identificador_hash, caduca_en) SELECT id, 'alta', '${HASH}', now() + interval '1 day' FROM ${SU_CUENTA}`,
    `INSERT INTO accesos_pendientes (usuaria_id, tipo, identificador_hash, caduca_en, fallos) SELECT id, 'codigo', '${HASH}', now() + interval '1 day', -1 FROM ${SU_CUENTA}`,
    `INSERT INTO accesos_pendientes (usuaria_id, tipo, identificador_hash, caduca_en, contrasena_hash) SELECT id, 'codigo', '${HASH}', now() + interval '1 day', '${CONTRASENA}' FROM ${SU_CUENTA}`,
    `INSERT INTO accesos_pendientes (usuaria_id, tipo, identificador_hash, caduca_en, contrasena_hash, pimienta_version) SELECT id, 'codigo', '${HASH}', now() + interval '1 day', 'secreta', 1 FROM ${SU_CUENTA}`,
    `INSERT INTO dispositivos_conocidos (usuaria_id, identificador_hash, caduca_en) SELECT id, 'claro', now() + interval '1 day' FROM ${SU_CUENTA}`,
    `INSERT INTO dispositivos_conocidos (usuaria_id, identificador_hash, caduca_en) SELECT id, '${HASH}', now() FROM ${SU_CUENTA}`,
    `INSERT INTO codigos_recuperacion (usuaria_id, codigo_hash) SELECT id, 'claro' FROM ${SU_CUENTA}`,
    "INSERT INTO intentos_acceso (tipo, clave_hash) VALUES ('cuenta', 'vera@ejemplo.test')",
    `INSERT INTO intentos_acceso (tipo, clave_hash, fallos) VALUES ('ip', '${HASH}', -1)`,
  ])('rechaza: %s', async (sentencia) => {
    await expect(migraciones.query(sentencia)).rejects.toMatchObject({
      code: NO_CUMPLE_LA_RESTRICCION,
    });
  });

  it('un código de recuperación no se repite en la misma cuenta', async () => {
    const insertar = `INSERT INTO codigos_recuperacion (usuaria_id, codigo_hash)
      SELECT id, '${HASH}' FROM ${SU_CUENTA}`;
    await migraciones.query(insertar);

    await expect(migraciones.query(insertar)).rejects.toMatchObject({ code: REPETIDO });
  });

  it('solo hay un enlace de alta vivo, y al gastarlo cabe otro', async () => {
    await crearEnlace('alta', HASH);
    await crearEnlace('recuperar_contrasena', 'c'.repeat(64));
    await migraciones.query('SAVEPOINT antes');
    await expect(crearEnlace('alta', OTRO_HASH)).rejects.toMatchObject({ code: REPETIDO });
    await migraciones.query('ROLLBACK TO antes');

    await migraciones.query("UPDATE enlaces_un_uso SET usado_en = now() WHERE tipo = 'alta'");
    await expect(crearEnlace('alta', OTRO_HASH)).resolves.toMatchObject({ rowCount: 1 });
  });

  it('de recuperar puede haber varios vivos a la vez', async () => {
    await crearEnlace('recuperar_contrasena', HASH);

    await expect(crearEnlace('recuperar_contrasena', OTRO_HASH)).resolves.toMatchObject({
      rowCount: 1,
    });
  });

  it('borrar a la usuaria no deja filas suyas en ninguna tabla', async () => {
    const { rows } = await crearEnlace('alta', HASH);
    await migraciones.query(
      `INSERT INTO accesos_pendientes (usuaria_id, tipo, identificador_hash, enlace_id, caduca_en)
       VALUES ($1, 'alta', $2, $3, now() + interval '30 minutes')`,
      [usuariaId, HASH, rows[0]?.id],
    );
    await migraciones.query(`
      INSERT INTO sesiones (usuaria_id, identificador_hash, dispositivo, caduca_en)
      SELECT id, '${HASH}', 'x', now() + interval '1 day' FROM ${SU_CUENTA};
      INSERT INTO dispositivos_confianza (usuaria_id, identificador_hash, nombre, caduca_en)
      SELECT id, '${HASH}', 'x', now() + interval '1 day' FROM ${SU_CUENTA};
      INSERT INTO dispositivos_conocidos (usuaria_id, identificador_hash, caduca_en)
      SELECT id, '${HASH}', now() + interval '1 day' FROM ${SU_CUENTA};
      INSERT INTO codigos_recuperacion (usuaria_id, codigo_hash) SELECT id, '${HASH}' FROM ${SU_CUENTA};
      INSERT INTO auditoria (usuaria_id, accion, resultado)
      SELECT id, 'entrar', 'correcto' FROM ${SU_CUENTA};
      INSERT INTO tareas (usuaria_id, clave, texto_cifrado, descripcion_cifrada, departamento, apuntada_el)
      SELECT id, gen_random_uuid()::text, '\\x00', '\\x00', 'hogar', '2026-12-01' FROM ${SU_CUENTA};
      INSERT INTO palabras_aprendidas (usuaria_id, palabras_cifradas)
      SELECT id, '\\x00' FROM ${SU_CUENTA}`);

    const { rows: tablas } = await migraciones.query<{ tabla: string }>(`
      SELECT table_name AS tabla FROM information_schema.columns
      WHERE table_schema = 'public' AND column_name = 'usuaria_id'`);
    const contar = async () => {
      const totales: number[] = [];
      for (const { tabla } of tablas) {
        const resultado = await migraciones.query(`SELECT 1 FROM ${tabla} WHERE usuaria_id = $1`, [
          usuariaId,
        ]);
        totales.push(resultado.rows.length);
      }
      return totales;
    };
    expect(await contar()).toEqual([1, 1, 1, 1, 1, 1, 1, 1, 1]);

    await migraciones.query('DELETE FROM usuarias WHERE id = $1', [usuariaId]);

    expect(await contar()).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0]);
  });
});
