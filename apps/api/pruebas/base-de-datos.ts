import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';

import { DockerComposeEnvironment, Wait } from 'testcontainers';
import type { TestProject } from 'vitest/node';

const RAIZ_DEL_REPOSITORIO = fileURLToPath(new URL('../../../', import.meta.url));
const PUERTO_DE_POSTGRES = 5432;
const PUERTO_LIBRE_CUALQUIERA = '0';

export interface BaseDePruebas {
  servidor: string;
  puerto: number;
  contrasenas: { oficina_app: string; oficina_migraciones: string };
}

declare module 'vitest' {
  export interface ProvidedContext {
    baseDePruebas: BaseDePruebas;
  }
}

/**
 * Levanta el mismo compose.yaml que se usa en desarrollo, como proyecto aparte:
 * otro nombre, otro volumen, otras contraseñas y un puerto libre al azar.
 */
export default async function prepararBaseDePruebas(proyecto: TestProject) {
  const contrasenas = {
    oficina_app: randomBytes(32).toString('hex'),
    oficina_migraciones: randomBytes(32).toString('hex'),
  };
  const entorno = await new DockerComposeEnvironment(RAIZ_DEL_REPOSITORIO, 'compose.yaml')
    .withEnvironment({
      BD_PUERTO: PUERTO_LIBRE_CUALQUIERA,
      BD_CONTRASENA_APP: contrasenas.oficina_app,
      BD_CONTRASENA_MIGRACIONES: contrasenas.oficina_migraciones,
    })
    .withWaitStrategy('postgres-1', Wait.forHealthCheck())
    .up(['postgres']);

  const contenedor = entorno.getContainer('postgres-1');
  proyecto.provide('baseDePruebas', {
    servidor: contenedor.getHost(),
    puerto: contenedor.getMappedPort(PUERTO_DE_POSTGRES),
    contrasenas,
  });

  return () => entorno.down({ removeVolumes: true });
}
