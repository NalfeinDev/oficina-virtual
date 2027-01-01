import type { Client } from 'pg';
import { afterAll, afterEach, beforeAll, expect, inject, it } from 'vitest';

import { darDeAlta } from '../../src/comandos/alta/alta.js';
import { conectarComo } from '../conexion.js';

const CLAVE = `1:${'a'.repeat(64)}`;
const MEDIA_HORA = 30 * 60_000;
const PERMISO_PARA_CREAR_ENLACES = 'INSERT ON enlaces_un_uso';

let migraciones: Client;

beforeAll(async () => {
  migraciones = await conectarComo('oficina_migraciones');
});

afterEach(() => migraciones.query('DELETE FROM usuarias'));

afterAll(() => migraciones.end());

async function ejecutar(respuestas: string[], cambios: Record<string, string> = {}) {
  const { puerto, contrasenas } = inject('baseDePruebas');
  const dicho: string[] = [];
  const variables = {
    DIRECCION: '127.0.0.1',
    PUERTO: '3000',
    BD_PUERTO: String(puerto),
    BD_CONTRASENA_APP: contrasenas.oficina_app,
    CLAVES_DE_CIFRADO: CLAVE,
    PIMIENTAS: CLAVE,
    CORREO_SALIENTE: 'smtp://127.0.0.1:1025',
    CORREO_REMITENTE: 'oficina@ejemplo.test',
    CORREO_DE_CONTACTO: 'ayuda@ejemplo.test',
    ORIGEN_PUBLICO: 'http://localhost:5173',
    ...cambios,
  };
  const haIdoBien = await darDeAlta(variables, {
    esUnaTerminal: true,
    preguntar: async () => respuestas.shift() ?? '',
    decir: (texto) => void dicho.push(texto),
    ensenarUnaVez: async () => {},
  });
  return { haIdoBien, dicho: dicho.join('\n') };
}

const leerEnlaces = async () =>
  (
    await migraciones.query(
      'SELECT identificador_hash, creado_en, caduca_en FROM enlaces_un_uso ORDER BY creado_en',
    )
  ).rows;

it('crea la usuaria con un enlace de 30 minutos; repetirlo deja solo el nuevo', async () => {
  expect((await ejecutar(['vera@ejemplo.test', 'Vera'])).haIdoBien).toBe(true);

  const [primero, ...otros] = await leerEnlaces();
  expect(otros).toEqual([]);
  expect(primero.caduca_en.getTime() - primero.creado_en.getTime()).toBe(MEDIA_HORA);

  expect((await ejecutar(['vera@ejemplo.test', 'Vera', 'sí'])).haIdoBien).toBe(true);
  const quedan = await leerEnlaces();
  expect(quedan).toHaveLength(1);
  expect(quedan[0].identificador_hash).not.toBe(primero.identificador_hash);
  expect((await migraciones.query('SELECT 1 FROM usuarias')).rowCount).toBe(1);
});

it('si falla al crear el enlace, no queda una cuenta a medias', async () => {
  await migraciones.query(`REVOKE ${PERMISO_PARA_CREAR_ENLACES} FROM oficina_app`);
  try {
    expect((await ejecutar(['vera@ejemplo.test', 'Vera'])).haIdoBien).toBe(false);
  } finally {
    await migraciones.query(`GRANT ${PERMISO_PARA_CREAR_ENLACES} TO oficina_app`);
  }

  expect((await migraciones.query('SELECT 1 FROM usuarias')).rowCount).toBe(0);
});

it('sin base de datos lo explica y termina con error', async () => {
  const { haIdoBien, dicho } = await ejecutar(['vera@ejemplo.test', 'Vera'], { BD_PUERTO: '1' });

  expect(haIdoBien).toBe(false);
  expect(dicho).toContain('¿Está en marcha la base de datos?');
});
