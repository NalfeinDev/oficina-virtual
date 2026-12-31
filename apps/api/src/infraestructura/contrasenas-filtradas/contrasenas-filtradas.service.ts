import { createHash } from 'node:crypto';

import { Injectable, Logger } from '@nestjs/common';

import { esContrasenaComun } from './contrasenas-comunes.js';

const DIRECCION_DEL_SERVICIO = 'https://api.pwnedpasswords.com/range/';
const CARACTERES_QUE_SE_ENVIAN = 5;
const MS_DE_ESPERA = 3000;

@Injectable()
export class ContrasenasFiltradasService {
  readonly #registro = new Logger(ContrasenasFiltradasService.name);

  async estaFiltrada(contrasena: string): Promise<boolean> {
    if (esContrasenaComun(contrasena)) return true;
    try {
      return await consultarElServicio(contrasena);
    } catch (error) {
      this.#registro.warn({ err: error }, 'No responde el servicio de contraseñas filtradas');
      return false;
    }
  }
}

async function consultarElServicio(contrasena: string): Promise<boolean> {
  const huella = createHash('sha1').update(contrasena).digest('hex').toUpperCase();
  const respuesta = await fetch(
    `${DIRECCION_DEL_SERVICIO}${huella.slice(0, CARACTERES_QUE_SE_ENVIAN)}`,
    {
      headers: { 'Add-Padding': 'true' },
      redirect: 'error',
      signal: AbortSignal.timeout(MS_DE_ESPERA),
    },
  );
  if (!respuesta.ok) throw new Error(`Respuesta ${respuesta.status}`);

  const final = huella.slice(CARACTERES_QUE_SE_ENVIAN);
  const lineas = (await respuesta.text()).split('\n').map((linea) => linea.trim().split(':'));
  return lineas.some(([resto, veces]) => resto === final && Number(veces) > 0);
}
