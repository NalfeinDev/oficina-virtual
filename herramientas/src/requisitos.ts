import { createServer } from 'node:net';
import { parseEnv } from 'node:util';

import {
  type Entorno,
  ErrorDeEntorno,
  leerEntorno,
} from '../../apps/api/src/configuracion/entorno.ts';
import { leerSiExiste } from './leer-si-existe.ts';
import { RequisitoIncumplido } from './requisito-incumplido.ts';

type Variables = Record<string, string | undefined>;

export function leerEntornoLocal(archivo: string, delSistema: Variables): Entorno {
  const contenido = leerSiExiste(archivo);
  if (contenido === undefined) {
    throw new RequisitoIncumplido(
      'Falta el archivo .env en la raíz del repositorio.\n' +
        'Créalo con: cp .env.example .env\n' +
        'Después rellena lo que está vacío; el propio archivo explica cómo.',
    );
  }

  try {
    const variables: Variables = { ...parseEnv(contenido), ...delSistema };
    return leerEntorno(variables);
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
    sonda.once('error', (error: NodeJS.ErrnoException) => resolver(error.code !== 'EADDRINUSE'));
    sonda.listen(puerto, direccion, () => sonda.close(() => resolver(true)));
  });
}
