import { createSecretKey, randomBytes } from 'node:crypto';

import type { Llavero } from '../../src/configuracion/entorno.js';

export function crearLlavero(...versiones: number[]): Llavero {
  return {
    versionActual: Math.max(...versiones),
    claves: new Map(versiones.map((version) => [version, createSecretKey(randomBytes(32))])),
  };
}

export function anadirClave({ claves }: Llavero, version: number): Llavero {
  return {
    versionActual: version,
    claves: new Map([...claves, ...crearLlavero(version).claves]),
  };
}
