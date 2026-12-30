import {
  ALTO_DE_PLATAFORMA,
  ALTO_DEL_SUELO,
  ALTO_MAXIMO_SOBRE_LA_PLATAFORMA,
  DEL_CENTRO_AL_BORDE_DE_LAS_ZONAS,
  ELEVACION_DE_LA_CAMARA,
  FONDO_DEL_SUELO,
  FRENTE_DEL_SUELO,
} from '../configuracion/medidas';

const MARGEN_EN_METROS = 0.8;

interface Tamanio {
  width: number;
  height: number;
}

function calcularAlturaEnPantallaDeLaDiagonal(xz: number, y: number): number {
  return y * Math.cos(ELEVACION_DE_LA_CAMARA) - xz * Math.SQRT2 * Math.sin(ELEVACION_DE_LA_CAMARA);
}

const BORDE_SUPERIOR_EN_PANTALLA = Math.max(
  calcularAlturaEnPantallaDeLaDiagonal(
    -DEL_CENTRO_AL_BORDE_DE_LAS_ZONAS,
    ALTO_DE_PLATAFORMA + ALTO_MAXIMO_SOBRE_LA_PLATAFORMA,
  ),
  calcularAlturaEnPantallaDeLaDiagonal(FONDO_DEL_SUELO, 0),
);
const BORDE_INFERIOR_EN_PANTALLA = calcularAlturaEnPantallaDeLaDiagonal(
  FRENTE_DEL_SUELO,
  -ALTO_DEL_SUELO,
);

const ANCHO_VISIBLE = (FRENTE_DEL_SUELO - FONDO_DEL_SUELO) * Math.SQRT2 + MARGEN_EN_METROS * 2;
const ALTO_VISIBLE = BORDE_SUPERIOR_EN_PANTALLA - BORDE_INFERIOR_EN_PANTALLA + MARGEN_EN_METROS * 2;

export const ALTURA_DE_LA_MIRADA =
  (BORDE_SUPERIOR_EN_PANTALLA + BORDE_INFERIOR_EN_PANTALLA) / 2 / Math.cos(ELEVACION_DE_LA_CAMARA);

export function calcularZoomCompleto({ width, height }: Tamanio): number {
  return Math.min(width / ANCHO_VISIBLE, height / ALTO_VISIBLE);
}
