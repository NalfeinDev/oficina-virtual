import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

import type { Llavero } from '../../configuracion/entorno.js';

const ALGORITMO = 'aes-256-gcm';
const BYTES_DE_LA_VERSION = 1;
const BYTES_DEL_VECTOR = 12;
const BYTES_DE_LA_ETIQUETA = 16;
const INICIO_DE_LA_ETIQUETA = BYTES_DE_LA_VERSION + BYTES_DEL_VECTOR;
const INICIO_DEL_TEXTO = INICIO_DE_LA_ETIQUETA + BYTES_DE_LA_ETIQUETA;

export type DatoCifrado = Uint8Array<ArrayBuffer>;

export interface LugarDelDato {
  tabla: string;
  campo: string;
  registroId: string;
  usuariaId: string;
}

export function cifrar(texto: string, lugar: LugarDelDato, llavero: Llavero): DatoCifrado {
  const vector = randomBytes(BYTES_DEL_VECTOR);
  const clave = buscarClave(llavero, llavero.versionActual);
  const cifrador = createCipheriv(ALGORITMO, clave, vector, {
    authTagLength: BYTES_DE_LA_ETIQUETA,
  }).setAAD(describirLugar(lugar));
  const cifrado = Buffer.concat([cifrador.update(texto, 'utf8'), cifrador.final()]);
  return Buffer.concat([Buffer.of(llavero.versionActual), vector, cifrador.getAuthTag(), cifrado]);
}

export function descifrar(dato: DatoCifrado, lugar: LugarDelDato, llavero: Llavero): string {
  const clave = buscarClave(llavero, leerVersionDeLaClave(dato));
  const vector = dato.subarray(BYTES_DE_LA_VERSION, INICIO_DE_LA_ETIQUETA);
  const descifrador = createDecipheriv(ALGORITMO, clave, vector, {
    authTagLength: BYTES_DE_LA_ETIQUETA,
  })
    .setAAD(describirLugar(lugar))
    .setAuthTag(dato.subarray(INICIO_DE_LA_ETIQUETA, INICIO_DEL_TEXTO));
  return Buffer.concat([
    descifrador.update(dato.subarray(INICIO_DEL_TEXTO)),
    descifrador.final(),
  ]).toString('utf8');
}

export function leerVersionDeLaClave(dato: DatoCifrado): number | undefined {
  return dato[0];
}

function buscarClave({ claves }: Llavero, version: number | undefined) {
  const clave = version && claves.get(version);
  if (!clave) throw new Error(`Falta la versión ${version} de la clave de cifrado`);
  return clave;
}

function describirLugar({ tabla, campo, registroId, usuariaId }: LugarDelDato): Buffer {
  return Buffer.from(JSON.stringify([tabla, campo, registroId, usuariaId]));
}
