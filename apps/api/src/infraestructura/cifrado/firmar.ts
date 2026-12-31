import { createHmac } from 'node:crypto';

import type { Llavero } from '../../configuracion/entorno.js';
import { buscarClave } from './buscar-clave.js';

export function firmarConPimienta(
  proposito: string,
  texto: string,
  pimientas: Llavero,
  version: number = pimientas.versionActual,
): string {
  return createHmac('sha256', buscarClave(pimientas, version, 'pimienta'))
    .update(JSON.stringify([proposito, texto]))
    .digest('hex');
}
