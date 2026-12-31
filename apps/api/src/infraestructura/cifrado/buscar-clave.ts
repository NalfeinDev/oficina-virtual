import type { KeyObject } from 'node:crypto';

import type { Llavero } from '../../configuracion/entorno.js';

export function buscarClave(
  { claves }: Llavero,
  version: number | undefined,
  nombre: string,
): KeyObject {
  const clave = version && claves.get(version);
  if (!clave) throw new Error(`Falta la versión ${version} de la ${nombre}`);
  return clave;
}
