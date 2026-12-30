import { rm } from 'node:fs/promises';
import path from 'node:path';

import { concurrently } from 'concurrently';

import { PUERTO_WEB } from '../../apps/web/puerto-de-desarrollo.ts';
import { levantarBase } from './base-de-datos.ts';
import { ejecutar, RAIZ_DEL_REPOSITORIO } from './ejecutar.ts';
import {
  comprobarDocker,
  comprobarPuertoLibre,
  leerEntornoLocal,
  RequisitoIncumplido,
} from './requisitos.ts';

const CARPETA_API = path.join(RAIZ_DEL_REPOSITORIO, 'apps/api');

async function preparar(): Promise<void> {
  const entorno = leerEntornoLocal(path.join(RAIZ_DEL_REPOSITORIO, '.env'), process.env);
  await comprobarPuertoLibre({
    puerto: entorno.PUERTO,
    direcciones: [entorno.DIRECCION],
    paraQue: 'la API',
    comoCambiarlo: '¿Tienes otro "pnpm dev" en marcha? Ciérralo, o cambia PUERTO en el .env.',
  });
  await comprobarPuertoLibre({
    puerto: PUERTO_WEB,
    direcciones: ['127.0.0.1', '::1'],
    paraQue: 'la web',
    comoCambiarlo: '¿Tienes otro "pnpm dev" en marcha? Ese puerto es fijo: hay que dejarlo libre.',
  });

  await comprobarDocker();
  escribir('Esperando a la base de datos…');
  await levantarBase(entorno.puertoDeLaBase);

  escribir('Compilando los contratos y la API…');
  await rm(path.join(CARPETA_API, 'dist-desarrollo'), { recursive: true, force: true });
  await compilar('@oficina/contratos', 'compilar');
  await compilar('@oficina/api', 'compilar:desarrollo');

  escribir(`Todo listo. La web estará en http://localhost:${PUERTO_WEB} (Ctrl+C para parar)\n`);
}

async function compilar(paquete: string, orden: string): Promise<void> {
  const { codigo, salida } = await ejecutar('pnpm', ['--filter', paquete, orden]);
  if (codigo === 0) return;
  throw new RequisitoIncumplido(`${paquete} no compila. Corrígelo y repite:\n${salida}`);
}

async function vigilar(): Promise<void> {
  let loHaParadoLaPersona = false;
  for (const senal of ['SIGINT', 'SIGTERM'] as const) {
    process.once(senal, () => {
      loHaParadoLaPersona = true;
    });
  }

  const { result } = concurrently(
    [
      tarea('contratos', 'magenta', 'packages/contratos', 'compilar:vigilar'),
      tarea('api-tsc', 'blue', 'apps/api', 'compilar:vigilar'),
      tarea('api', 'cyan', 'apps/api', 'arrancar:vigilar'),
      tarea('web', 'green', 'apps/web', 'arrancar:vigilar'),
    ],
    { prefix: 'name', padPrefix: true, killOthersOn: ['failure', 'success'] },
  );

  try {
    await result;
  } catch {
    if (!loHaParadoLaPersona) {
      throw new RequisitoIncumplido('Una de las partes se ha cerrado: el motivo está más arriba.');
    }
  }
  escribir('\nParado. La base de datos sigue en marcha; para pararla: docker compose stop');
}

function tarea(name: string, prefixColor: string, carpeta: string, orden: string) {
  return {
    name,
    prefixColor,
    cwd: path.join(RAIZ_DEL_REPOSITORIO, carpeta),
    command: `pnpm --silent ${orden}`,
  };
}

function escribir(texto: string): void {
  process.stdout.write(`${texto}\n`);
}

try {
  await preparar();
  await vigilar();
} catch (error) {
  if (!(error instanceof RequisitoIncumplido)) throw error;
  process.stderr.write(`\n✖ ${error.message.replaceAll('\n', '\n  ')}\n\n`);
  process.exitCode = 1;
}
