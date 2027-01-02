import { open } from 'node:fs/promises';

import { Injectable, Logger } from '@nestjs/common';

import { abrirBaseDeSitios, ARCHIVO_DE_SITIOS } from './base-de-sitios.js';
import { leerSitio, type Sitio } from './sitio.js';

const TAMANIO_DE_LA_RED = /\/\d+$/;

@Injectable()
export class SitiosService {
  readonly #registro = new Logger(SitiosService.name);
  #lector: ReturnType<typeof abrirBaseDeSitios> | undefined;
  #modificadoEn: number | undefined;

  localizar(ip: string): Sitio | undefined {
    try {
      return leerSitio(this.#lector?.get(ip.replace(TAMANIO_DE_LA_RED, '')));
    } catch (error) {
      this.#registro.warn({ err: error }, 'No se ha podido calcular un sitio');
      return undefined;
    }
  }

  async releer(archivo: URL = ARCHIVO_DE_SITIOS): Promise<void> {
    try {
      await using abierto = await open(archivo).catch(ignorarSiNoExiste);
      if (!abierto) return;
      const { mtimeMs } = await abierto.stat();
      if (mtimeMs === this.#modificadoEn) return;
      this.#lector = abrirBaseDeSitios(await abierto.readFile());
      this.#modificadoEn = mtimeMs;
    } catch (error) {
      this.#registro.warn({ err: error }, 'No se ha podido leer la base de sitios');
    }
  }
}

function ignorarSiNoExiste(error: NodeJS.ErrnoException): undefined {
  if (error.code !== 'ENOENT') throw error;
}
