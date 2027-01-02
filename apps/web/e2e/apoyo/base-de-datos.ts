import { execFile } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

import { DockerComposeEnvironment, Wait } from 'testcontainers';

import { CARRILES, guardarEnElCarril } from './carriles.js';

const RAIZ_DEL_REPOSITORIO = fileURLToPath(new URL('../../../../', import.meta.url));
const PUERTO_DE_POSTGRES = 5432;
const PUERTO_LIBRE_CUALQUIERA = '0';

export default async function prepararBasesDeDatos() {
  const secretos = {
    BD_CONTRASENA_APP: crearClave(),
    BD_CONTRASENA_MIGRACIONES: crearClave(),
    CLAVES_DE_CIFRADO: `1:${crearClave()}`,
    PIMIENTAS: `1:${crearClave()}`,
  };
  Object.assign(process.env, secretos);
  const entornos = await Promise.all(
    Array.from({ length: CARRILES }, (_, carril) => prepararBase(carril, secretos)),
  );
  return () => Promise.all(entornos.map((entorno) => entorno.down({ removeVolumes: true })));
}

async function prepararBase(carril: number, secretos: Record<string, string>) {
  const entorno = await new DockerComposeEnvironment(RAIZ_DEL_REPOSITORIO, 'compose.yaml')
    .withEnvironment({ ...secretos, BD_PUERTO: PUERTO_LIBRE_CUALQUIERA })
    .withWaitStrategy('postgres-1', Wait.forHealthCheck())
    .up(['postgres']);

  const contenedor = entorno.getContainer('postgres-1');
  const puerto = String(contenedor.getMappedPort(PUERTO_DE_POSTGRES));
  guardarEnElCarril(carril, { BD_PUERTO: puerto, CONTENEDOR_DE_LA_BASE: contenedor.getId() });
  await promisify(execFile)('node', ['herramientas/src/prisma.ts', 'migrate', 'deploy'], {
    cwd: RAIZ_DEL_REPOSITORIO,
    env: { ...process.env, BD_PUERTO: puerto },
  });
  return entorno;
}

function crearClave(): string {
  return randomBytes(32).toString('hex');
}
