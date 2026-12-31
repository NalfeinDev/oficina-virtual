import { rm } from 'node:fs/promises';
import path from 'node:path';

import { PUERTO_WEB } from '../../apps/web/puerto-de-desarrollo.ts';
import { levantarBase } from './base-de-datos.ts';
import { levantarBuzon, PUERTO_DEL_BUZON } from './buzon.ts';
import { comprobarDocker } from './docker.ts';
import { ejecutar, RAIZ_DEL_REPOSITORIO } from './ejecutar.ts';
import { escribir } from './escribir.ts';
import { aplicarMigraciones, generarCliente } from './prisma/migraciones.ts';
import { RequisitoIncumplido } from './requisito-incumplido.ts';
import { comprobarPuertoLibre, leerEntornoLocal } from './requisitos.ts';

const CARPETA_API = path.join(RAIZ_DEL_REPOSITORIO, 'apps/api');

export async function prepararDesarrollo(): Promise<void> {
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

  await comprobarDocker('la base de datos y el correo de pruebas');
  escribir('Esperando a la base de datos…');
  await levantarBase(entorno.BD_PUERTO);
  await levantarBuzon();
  await aplicarMigraciones();
  await generarCliente();

  escribir('Compilando los contratos y la API…');
  await rm(path.join(CARPETA_API, 'dist-desarrollo'), { recursive: true, force: true });
  await compilar('@oficina/contratos', 'compilar');
  await compilar('@oficina/api', 'compilar:desarrollo');

  escribir(
    `Todo listo. La web estará en http://localhost:${PUERTO_WEB} (Ctrl+C para parar)\n` +
      `Los correos no salen de aquí: se leen en http://localhost:${PUERTO_DEL_BUZON}\n`,
  );
}

async function compilar(paquete: string, orden: string): Promise<void> {
  const { codigo, salida } = await ejecutar('pnpm', ['--filter', paquete, orden]);
  if (codigo === 0) return;
  throw new RequisitoIncumplido(`${paquete} no compila. Corrígelo y repite:\n${salida}`);
}
