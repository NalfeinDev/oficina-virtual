import path from 'node:path';

import { concurrently } from 'concurrently';

import { RAIZ_DEL_REPOSITORIO } from './ejecutar.ts';
import { escribir } from './escribir.ts';
import { RequisitoIncumplido } from './requisito-incumplido.ts';

export async function vigilarDesarrollo(): Promise<void> {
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
