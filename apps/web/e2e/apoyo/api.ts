import { type ChildProcess, spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

import { expect } from '@playwright/test';

import { DIRECCION_LOCAL, PUERTO_API, URL_API, URL_WEB } from './puertos.js';

export const CARPETA_API = fileURLToPath(new URL('../../../api/', import.meta.url));
const URL_ESTADO = `${URL_API}/servicio/estado`;

export const ENTORNO_DE_LA_API = {
  DIRECCION: DIRECCION_LOCAL,
  PUERTO: String(PUERTO_API),
  ORIGEN_PUBLICO: URL_WEB,
  PROXIES_DE_CONFIANZA: DIRECCION_LOCAL,
  CORREO_SALIENTE: 'smtp://127.0.0.1:1025',
  CORREO_REMITENTE: 'oficina@ejemplo.test',
};

export class ApiDePruebas {
  #proceso: ChildProcess | undefined;

  async arrancar(): Promise<void> {
    if (this.#proceso) return;
    const proceso = spawn(process.execPath, ['dist/main.js'], {
      cwd: CARPETA_API,
      env: { ...process.env, ...ENTORNO_DE_LA_API },
      stdio: ['ignore', 'ignore', 'inherit'],
    });
    this.#proceso = proceso;
    await expect(async () => {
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
