import { existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { parseEnv } from 'node:util';

import {
  type Entorno,
  ErrorDeEntorno,
  leerEntorno,
} from '../../apps/api/src/configuracion/entorno.ts';
import { RequisitoIncumplido } from './requisito-incumplido.ts';

const PUERTO_DE_LA_BASE_POR_DEFECTO = 5433;

type Variables = Record<string, string | undefined>;

export interface EntornoLocal extends Entorno {
  puertoDeLaBase: number;
}

/** Igual que al arrancar la API, lo que ya esté en el sistema manda sobre el archivo. */
export function leerEntornoLocal(archivo: string, delSistema: Variables): EntornoLocal {
  if (!existsSync(archivo)) {
    throw new RequisitoIncumplido(
      'Falta el archivo .env en la raíz del repositorio.\n' +
        'Créalo con: cp .env.example .env\n' +
        'Después rellena las dos contraseñas; el propio archivo explica cómo.',
    );
  }

  const variables: Variables = { ...parseEnv(readFileSync(archivo, 'utf8')), ...delSistema };
  try {
    return {
      ...leerEntorno(variables),
      puertoDeLaBase: Number(variables['BD_PUERTO'] || PUERTO_DE_LA_BASE_POR_DEFECTO),
    };
  } catch (error) {
    if (!(error instanceof ErrorDeEntorno)) throw error;
    throw new RequisitoIncumplido(`${error.message}\nCompara tu .env con .env.example.`);
  }
}

interface PuertoNecesario {
  puerto: number;
  direcciones: string[];
  paraQue: string;
  comoCambiarlo: string;
}

export async function comprobarPuertoLibre({
  puerto,
  direcciones,
  paraQue,
  comoCambiarlo,
}: PuertoNecesario): Promise<void> {
  const libres = await Promise.all(direcciones.map((direccion) => estaLibre(puerto, direccion)));
  if (libres.every(Boolean)) return;
  throw new RequisitoIncumplido(
    `El puerto ${puerto}, el de ${paraQue}, está ocupado.\n` +
      `Mira quién lo usa con: ss -ltnp 'sport = :${puerto}'\n${comoCambiarlo}`,
  );
}

function estaLibre(puerto: number, direccion: string): Promise<boolean> {
  return new Promise((resolver) => {
    const sonda = createServer();
    // Si el equipo no tiene esa dirección (IPv6 apagado, por ejemplo), nadie la ocupa.
    sonda.once('error', (error: NodeJS.ErrnoException) => resolver(error.code !== 'EADDRINUSE'));
    sonda.listen(puerto, direccion, () => sonda.close(() => resolver(true)));
  });
}
