import {
  ALTO_DE_PLATAFORMA,
  ALTO_DEL_SUELO,
  ALTO_MAXIMO,
  BORDE_DE_LAS_ZONAS,
  ELEVACION_DE_LA_CAMARA,
  FONDO_DEL_SUELO,
  FRENTE_DEL_SUELO,
} from '../configuracion/medidas';

/** Aire alrededor de la oficina, en metros. */
const AIRE = 0.8;

interface Tamanio {
  width: number;
  height: number;
}

/** Altura en pantalla, en metros, de un punto que está en la diagonal de la oficina. */
function calcularAlturaEnPantalla(xz: number, y: number): number {
  return y * Math.cos(ELEVACION_DE_LA_CAMARA) - xz * Math.SQRT2 * Math.sin(ELEVACION_DE_LA_CAMARA);
}

/** Lo más alto que puede verse es una pared en la esquina del fondo. */
const ARRIBA = Math.max(
  calcularAlturaEnPantalla(-BORDE_DE_LAS_ZONAS, ALTO_DE_PLATAFORMA + ALTO_MAXIMO),
  calcularAlturaEnPantalla(FONDO_DEL_SUELO, 0),
);
const ABAJO = calcularAlturaEnPantalla(FRENTE_DEL_SUELO, -ALTO_DEL_SUELO);

const ANCHO_VISIBLE = (FRENTE_DEL_SUELO - FONDO_DEL_SUELO) * Math.SQRT2 + AIRE * 2;
const ALTO_VISIBLE = ARRIBA - ABAJO + AIRE * 2;

/** Altura del punto al que mira la cámara para que sobre lo mismo por arriba que por abajo. */
export const ALTURA_DE_LA_MIRADA = (ARRIBA + ABAJO) / 2 / Math.cos(ELEVACION_DE_LA_CAMARA);

/** Píxeles por metro para que la oficina completa quepa en el lienzo. */
export function calcularZoomCompleto({ width, height }: Tamanio): number {
  return Math.min(width / ANCHO_VISIBLE, height / ALTO_VISIBLE);
}
