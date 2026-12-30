import { type ChildProcess, spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

import { expect } from '@playwright/test';

import { DIRECCION_LOCAL, PUERTO_API } from './puertos.js';

const CARPETA_API = fileURLToPath(new URL('../../../api/', import.meta.url));
const URL_ESTADO = `http://${DIRECCION_LOCAL}:${PUERTO_API}/api/servicio/estado`;

/** La API compilada, en un proceso que cada prueba puede parar y arrancar. */
export class ApiDePruebas {
  #proceso: ChildProcess | undefined;

  async arrancar(): Promise<void> {
    const proceso = spawn(process.execPath, ['dist/main.js'], {
      cwd: CARPETA_API,
      env: { ...process.env, DIRECCION: DIRECCION_LOCAL, PUERTO: String(PUERTO_API) },
      stdio: ['ignore', 'ignore', 'inherit'],
    });
    this.#proceso = proceso;
    await expect(async () => {
      // Sin esto, otra API que ya ocupase el puerto se daría por buena.
      expect(proceso.exitCode, 'La API de pruebas se ha cerrado sola').toBeNull();
      expect((await fetch(URL_ESTADO)).ok).toBe(true);
    }).toPass({ intervals: [100], timeout: 10_000 });
  }

  async parar(): Promise<void> {
    const proceso = this.#proceso;
    this.#proceso = undefined;
    if (!proceso || proceso.exitCode !== null) return;

    const cierre = once(proceso, 'exit');
    proceso.kill();
    await cierre;
  }
}
