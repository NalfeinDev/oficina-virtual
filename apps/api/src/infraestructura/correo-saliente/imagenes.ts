import { readFileSync } from 'node:fs';

import { type Firmante, FIRMANTES } from './firmantes.js';

const CARPETA = new URL('../../../imagenes/correo/', import.meta.url);
const DIBUJOS = ['kiro-asomado', 'kiro-puerta', 'clara-avion', 'vera-llave'] as const;

export type Dibujo = (typeof DIBUJOS)[number];
export type Imagen = Dibujo | `${Firmante}-retrato`;

const CONTENIDOS = new Map(
  [...DIBUJOS, ...Object.keys(FIRMANTES).map((firmante) => `${firmante}-retrato`)].map((imagen) => [
    imagen,
    readFileSync(new URL(`${imagen}.png`, CARPETA)),
  ]),
);

export function adjuntarImagen(imagen: Imagen) {
  return {
    filename: `${imagen}.png`,
    content: CONTENIDOS.get(imagen),
    contentType: 'image/png',
    contentDisposition: 'inline',
    cid: identificarImagen(imagen),
  } as const;
}

export function identificarImagen(imagen: Imagen): string {
  return `${imagen}@oficina`;
}
