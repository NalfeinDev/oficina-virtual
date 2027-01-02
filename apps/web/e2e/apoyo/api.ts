import { type ChildProcess, spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

import { expect } from '@playwright/test';

import { leerDelCarril } from './carriles.js';
import { DIRECCION_LOCAL, PUERTO_API, PUERTO_CORREO, URL_API, URL_WEB } from './puertos.js';

export const CARPETA_API = fileURLToPath(new URL('../../../api/', import.meta.url));
export const COMPILADA = 'dist-pruebas';
const URL_ESTADO = `${URL_API}/servicio/estado`;

export const leerEntornoDeLaApi = () => ({
  BD_PUERTO: leerDelCarril('BD_PUERTO'),
  DIRECCION: DIRECCION_LOCAL,
  PUERTO: String(PUERTO_API),
  ORIGEN_PUBLICO: URL_WEB,
  PROXIES_DE_CONFIANZA: DIRECCION_LOCAL,
  CORREO_SALIENTE: `smtp://${DIRECCION_LOCAL}:${PUERTO_CORREO}`,
  CORREO_REMITENTE: 'oficina@ejemplo.test',
  CORREO_DE_CONTACTO: 'ayuda@ejemplo.test',
  NOMBRE_DE_CONTACTO: 'Leo',
});

export class ApiDePruebas {
  #proceso: ChildProcess | undefined;

  async arrancar(): Promise<void> {
    if (this.#proceso) return;
    const proceso = spawn(process.execPath, [`${COMPILADA}/main.js`], {
      cwd: CARPETA_API,
      env: { ...process.env, ...leerEntornoDeLaApi() },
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
