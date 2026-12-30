import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

import {
  DockerComposeEnvironment,
  type StartedDockerComposeEnvironment,
  type StartedTestContainer,
  Wait,
} from 'testcontainers';
import { z } from 'zod';

const esquemaPaquete = z.object({ version: z.string() });
const esquemaNavegadores = z.object({
  browsers: z.array(z.object({ name: z.string(), revision: z.string() })),
});

const PUERTO_DEL_NAVEGADOR = 3000;
const CARPETA_DE_NAVEGADORES = '/ms-playwright';

/**
 * Playwright no da soporte a todos los Linux, así que el navegador va en su imagen
 * oficial y las pruebas, fuera. Devuelve la función que lo para.
 */
export default async function prepararNavegador() {
  const { ruta, version } = localizarPlaywright();
  const entorno = await levantarNavegador(ruta, version);
  const contenedor = entorno.getContainer('navegador-1');

  try {
    await comprobarNavegador(contenedor, ruta, version);
  } catch (error) {
    await entorno.down();
    throw error;
  }

  const direccion = `${contenedor.getHost()}:${contenedor.getMappedPort(PUERTO_DEL_NAVEGADOR)}`;
  // Playwright pasa a sus procesos las variables que se definen aquí.
  process.env['NAVEGADOR_WS'] = `ws://${direccion}/`;
  return () => entorno.down();
}

function localizarPlaywright(): { ruta: string; version: string } {
  const desdePruebas = createRequire(import.meta.url);
  const desdePlaywright = createRequire(desdePruebas.resolve('@playwright/test'));
  const desdeNucleo = createRequire(desdePlaywright.resolve('playwright/package.json'));
  const paquete = desdeNucleo.resolve('playwright-core/package.json');
  const { version } = esquemaPaquete.parse(leerJson(paquete));
  return { ruta: path.dirname(paquete), version };
}

async function levantarNavegador(
  ruta: string,
  version: string,
): Promise<StartedDockerComposeEnvironment> {
  try {
    return await new DockerComposeEnvironment(import.meta.dirname, 'navegador.compose.yaml')
      .withEnvironment({ VERSION_DE_PLAYWRIGHT: version, RUTA_DE_PLAYWRIGHT_CORE: ruta })
      .withWaitStrategy('navegador-1', Wait.forLogMessage(/Listening on/))
      .up();
  } catch (error) {
    throw new Error(
      `No se ha podido levantar la imagen de Playwright v${version}, la del paquete instalado. ` +
        'Comprueba que Docker está en marcha y que esa versión de la imagen existe.',
      { cause: error },
    );
  }
}

/** La imagen y el paquete tienen que traer la misma revisión de Chromium. */
async function comprobarNavegador(
  contenedor: StartedTestContainer,
  ruta: string,
  version: string,
): Promise<void> {
  const { browsers } = esquemaNavegadores.parse(leerJson(path.join(ruta, 'browsers.json')));
  const revision = browsers.find(({ name }) => name === 'chromium')?.revision;
  const { output } = await contenedor.exec(['ls', CARPETA_DE_NAVEGADORES]);
  if (revision && output.split('\n').includes(`chromium-${revision}`)) return;

  throw new Error(
    `La imagen de Playwright no coincide con el paquete @playwright/test ${version}: ` +
      `falta chromium-${revision}. Las dos versiones tienen que ser la misma.`,
  );
}

function leerJson(archivo: string): unknown {
  return JSON.parse(readFileSync(archivo, 'utf8'));
}
