import { randomBytes } from 'node:crypto';
import { setTimeout as esperar } from 'node:timers/promises';

import type { Client } from 'pg';
import { afterAll, afterEach, beforeAll, beforeEach, expect, inject, it } from 'vitest';

import { cambiarClave } from '../../src/comandos/cambiar-clave/cambiar-clave.js';
import { listarColumnasCifradas } from '../../src/comandos/cambiar-clave/columnas-cifradas.js';
import { leerEntorno, type Llavero } from '../../src/configuracion/entorno.js';
import {
  cifrar,
  type DatoCifrado,
  descifrar,
  leerVersionDeLaClave,
} from '../../src/infraestructura/cifrado/cifrar-campo.js';
import { PrismaService } from '../../src/infraestructura/prisma/prisma.service.js';
import { conectarComo } from '../conexion.js';

const CLAVE_1 = `1:${randomBytes(32).toString('hex')}`;
const CLAVE_2 = `2:${randomBytes(32).toString('hex')}`;
const TABLAS = ['usuarias', 'accesos_pendientes'] as const;
const FILAS_POR_TABLA = 101;

let base: Client;
let migraciones: Client;
let propias: string[] = [];
let antes: Llavero;
let despues: Llavero;

const variables = (claves: string) => {
  const { puerto, contrasenas } = inject('baseDePruebas');
  return {
    DIRECCION: '127.0.0.1',
    PUERTO: '3000',
    BD_PUERTO: String(puerto),
    BD_CONTRASENA_APP: contrasenas.oficina_app,
    CLAVES_DE_CIFRADO: claves,
    PIMIENTAS: CLAVE_1,
    CORREO_SALIENTE: 'smtp://127.0.0.1:1025',
    CORREO_REMITENTE: 'oficina@ejemplo.test',
    CORREO_DE_CONTACTO: 'ayuda@ejemplo.test',
    NOMBRE_DE_CONTACTO: 'Leo',
    ORIGEN_PUBLICO: 'https://oficina.test',
    PROXIES_DE_CONFIANZA: '10.0.0.1',
  };
};
const cambiar = () => cambiarClave(variables(`${CLAVE_1},${CLAVE_2}`));

interface Fila {
  id: string;
  usuaria_id: string;
  totp_cifrado: DatoCifrado;
}

const lugarDe = (tabla: string, { id, usuaria_id: usuariaId }: Omit<Fila, 'totp_cifrado'>) => ({
  tabla,
  campo: 'totp_cifrado',
  registroId: id,
  usuariaId,
});

async function leerFilas(tabla: (typeof TABLAS)[number]): Promise<Fila[]> {
  const consulta = {
    usuarias:
      'SELECT id, id AS usuaria_id, totp_cifrado FROM usuarias WHERE totp_cifrado IS NOT NULL ORDER BY id',
    accesos_pendientes: 'SELECT id, usuaria_id, totp_cifrado FROM accesos_pendientes ORDER BY id',
  }[tabla];
  return (await base.query<Fila>(consulta)).rows;
}

async function guardar(tabla: (typeof TABLAS)[number], id: string, dato: DatoCifrado) {
  const orden = {
    usuarias: 'UPDATE usuarias SET totp_cifrado = $2 WHERE id = $1',
    accesos_pendientes: 'UPDATE accesos_pendientes SET totp_cifrado = $2 WHERE id = $1',
  }[tabla];
  await base.query(orden, [id, dato]);
}

const enOrden = ({ tabla, campo }: { tabla: string; campo: string }) => `${tabla} ${campo}`;

beforeAll(async () => {
  base = await conectarComo('oficina_app');
  migraciones = await conectarComo('oficina_migraciones');
  antes = leerEntorno(variables(CLAVE_1)).CLAVES_DE_CIFRADO;
  despues = leerEntorno(variables(`${CLAVE_1},${CLAVE_2}`)).CLAVES_DE_CIFRADO;
});

beforeEach(async () => {
  const { rows: usuarias } = await base.query<Omit<Fila, 'totp_cifrado'>>(
    `INSERT INTO usuarias (correo, nombre)
     SELECT gen_random_uuid() || '@ejemplo.test', 'Vera' FROM generate_series(1, $1::int)
     RETURNING id, id AS usuaria_id`,
    [FILAS_POR_TABLA],
  );
  propias = usuarias.map(({ id }) => id);
  const { rows: pendientes } = await base.query<Omit<Fila, 'totp_cifrado'>>(
    `INSERT INTO accesos_pendientes (usuaria_id, tipo, identificador_hash, caduca_en)
     SELECT id, 'cambio_totp', encode(sha256(id::text::bytea), 'hex'), now() + interval '5 minutes'
     FROM unnest($1::uuid[]) AS id RETURNING id, usuaria_id`,
    [propias],
  );
  for (const [tabla, filas] of [
    ['usuarias', usuarias],
    ['accesos_pendientes', pendientes],
  ] as const) {
    for (const fila of filas) {
      await guardar(tabla, fila.id, cifrar(`secreto ${fila.id}`, lugarDe(tabla, fila), antes));
    }
  }
});

afterEach(() => migraciones.query('DELETE FROM usuarias WHERE id = ANY($1)', [propias]));

afterAll(() => Promise.all([base.end(), migraciones.end()]));

it('el comando conoce todas las columnas cifradas de la base', async () => {
  const { rows } = await base.query<{ tabla: string; campo: string }>(
    `SELECT table_name AS tabla, column_name AS campo FROM information_schema.columns
     WHERE table_schema = 'public' AND column_name LIKE '%\\_cifrad%' ORDER BY tabla, campo`,
  );
  const prisma = new PrismaService(leerEntorno(variables(CLAVE_1)));

  const conocidas = listarColumnasCifradas(prisma).map(({ tabla, campo }) => ({ tabla, campo }));

  expect(rows.length).toBeGreaterThan(0);
  expect(conocidas.map(enOrden).toSorted()).toEqual(rows.map(enOrden).toSorted());
});

it('en la base no se lee, y tras cambiar la clave se conserva todo', async () => {
  const [original] = await leerFilas('usuarias');
  expect(Buffer.from(original?.totp_cifrado ?? []).includes('secreto')).toBe(false);

  const { mensaje, haIdoBien } = await cambiar();

  expect(mensaje).toContain(`con la clave 2: ${2 * FILAS_POR_TABLA}`);
  expect(haIdoBien).toBe(true);
  for (const tabla of TABLAS) {
    const filas = await leerFilas(tabla);
    expect(filas).toHaveLength(FILAS_POR_TABLA);
    for (const fila of filas) {
      expect(leerVersionDeLaClave(fila.totp_cifrado)).toBe(2);
      expect(descifrar(fila.totp_cifrado, lugarDe(tabla, fila), despues)).toBe(
        `secreto ${fila.id}`,
      );
    }
  }
});

it('repetirlo no cambia ni un byte', async () => {
  await cambiar();
  const primera = await leerFilas('usuarias');

  expect((await cambiar()).mensaje).toContain(`Ya lo estaban: ${2 * FILAS_POR_TABLA}.`);
  expect(await leerFilas('usuarias')).toEqual(primera);
});

it('un dato copiado a otra fila no se lee ni se cambia', async () => {
  const [una, otra] = await leerFilas('usuarias');
  if (!una || !otra) throw new Error('Faltan filas');
  await guardar('usuarias', otra.id, una.totp_cifrado);

  const { mensaje, haIdoBien } = await cambiar();

  expect(haIdoBien).toBe(false);
  expect(mensaje).toContain('No se han podido leer y siguen como estaban: 1.');
  expect(mensaje).toContain('No quites todavía las claves anteriores.');
});

it('lo que se escribe durante el cambio no se pierde', async () => {
  const [fila] = await leerFilas('usuarias');
  if (!fila) throw new Error('Falta la fila');
  const otraConexion = await conectarComo('oficina_app');
  await otraConexion.query('BEGIN');
  await otraConexion.query('UPDATE usuarias SET totp_cifrado = $2 WHERE id = $1', [
    fila.id,
    cifrar('recién escrito', lugarDe('usuarias', fila), antes),
  ]);

  const enMarcha = cambiar();
  await esperarAQueSeBloquee();
  await otraConexion.query('COMMIT');
  await otraConexion.end();

  expect((await enMarcha).mensaje).toContain('Han cambiado mientras tanto: 1. Repite el comando.');
  expect((await cambiar()).haIdoBien).toBe(true);
  const [final] = await leerFilas('usuarias');
  expect(final && descifrar(final.totp_cifrado, lugarDe('usuarias', final), despues)).toBe(
    'recién escrito',
  );
});

async function esperarAQueSeBloquee(): Promise<void> {
  const { rowCount } = await base.query(
    "SELECT 1 FROM pg_stat_activity WHERE usename = 'oficina_app' AND wait_event_type = 'Lock'",
  );
  if (rowCount) return;
  await esperar(20);
  await esperarAQueSeBloquee();
}
