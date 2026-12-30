import { createHash } from 'node:crypto';
import { chmod, mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { gunzipSync } from 'node:zlib';

import { RequisitoIncumplido } from '../requisito-incumplido.ts';

const SERVIDOR = 'https://binaries.prisma.sh/all_commits';
const SOLO_LEER_Y_EJECUTAR = 0o555;
const COMO_ACTUALIZAR = 'Sigue «Actualizar Prisma» en el README. No se ejecuta nada sin comprobar.';

export interface Motor {
  version: string;
  plataforma: string;
}

export interface MotorConocido {
  version: string;
  huellas: Readonly<Record<string, string>>;
}

export async function prepararMotor(
  motor: Motor,
  conocido: MotorConocido,
  carpeta: string,
): Promise<string> {
  const huella = buscarHuella(motor, conocido);
  const archivo = path.join(carpeta, `schema-engine-${motor.version}-${motor.plataforma}`);

  const guardado = await leerSiExiste(archivo);
  if (guardado) {
    comprobarHuella(guardado, huella, archivo);
    return archivo;
  }

  const direccion = `${SERVIDOR}/${motor.version}/${motor.plataforma}/schema-engine.gz`;
  const descargado = gunzipSync(await descargar(direccion));
  comprobarHuella(descargado, huella, direccion);
  await guardar(archivo, descargado);
  return archivo;
}

function buscarHuella({ version, plataforma }: Motor, conocido: MotorConocido): string {
  if (version !== conocido.version) {
    throw new RequisitoIncumplido(
      `El motor de Prisma ha cambiado de versión y sus huellas no están guardadas.\n${COMO_ACTUALIZAR}`,
    );
  }
  const huella = conocido.huellas[plataforma];
  if (huella) return huella;
  throw new RequisitoIncumplido(
    `Falta la huella del motor de Prisma para ${plataforma}.\n${COMO_ACTUALIZAR}`,
  );
}

function comprobarHuella(contenido: Buffer, esperada: string, origen: string): void {
  const huella = createHash('sha256').update(contenido).digest('hex');
  if (huella === esperada) return;
  throw new RequisitoIncumplido(
    `El motor de Prisma no es el esperado y no se ha ejecutado.\n` +
      `Origen: ${origen}\nEsperada: ${esperada}\nRecibida: ${huella}`,
  );
}

async function leerSiExiste(archivo: string): Promise<Buffer | undefined> {
  try {
    return await readFile(archivo);
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return undefined;
    throw error;
  }
}

async function descargar(direccion: string): Promise<Buffer> {
  try {
    const respuesta = await fetch(direccion);
    if (!respuesta.ok) throw new Error(`Respuesta ${respuesta.status}`);
    return Buffer.from(await respuesta.arrayBuffer());
  } catch (error) {
    throw new RequisitoIncumplido(
      `No se ha podido descargar el motor de Prisma: ${String(error)}\n${direccion}`,
    );
  }
}

async function guardar(archivo: string, contenido: Buffer): Promise<void> {
  const provisional = `${archivo}.${process.pid}`;
  await mkdir(path.dirname(archivo), { recursive: true });
  await writeFile(provisional, contenido);
  await chmod(provisional, SOLO_LEER_Y_EJECUTAR);
  await rename(provisional, archivo);
}
