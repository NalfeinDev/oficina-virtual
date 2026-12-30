import { LADO_DEL_SUELO } from '../configuracion/medidas';

/** Altura de la cámara sobre el horizonte. */
export const ELEVACION = Math.PI / 6;

/** Deja sitio a lo que sobresale del suelo y un respiro alrededor. */
const ALTURA_RESERVADA = 3;
const MARGEN = 1;

/** Vista de esquina, la oficina es un rombo: tan ancho como la diagonal del suelo. */
const ANCHO_VISIBLE = LADO_DEL_SUELO * Math.SQRT2 + MARGEN * 2;
const ALTO_VISIBLE =
  LADO_DEL_SUELO * Math.SQRT2 * Math.sin(ELEVACION) +
  ALTURA_RESERVADA * Math.cos(ELEVACION) +
  MARGEN * 2;

interface Tamanio {
  width: number;
  height: number;
}

/** Píxeles por metro para que la oficina completa quepa en el lienzo. */
export function calcularZoomCompleto({ width, height }: Tamanio): number {
  return Math.min(width / ANCHO_VISIBLE, height / ALTO_VISIBLE);
}
