import {
  ALTO_DE_PLATAFORMA,
  ALTO_DEL_SUELO,
  ALTO_MAXIMO_SOBRE_LA_PLATAFORMA,
  ELEVACION_DE_LA_CAMARA,
  FONDO_DE_LAS_ZONAS,
  SUELO,
} from '../configuracion/medidas';

const MARGEN_EN_METROS = 0.8;
const METROS_VISIBLES_DE_CERCA = 6;

export interface Tamanio {
  width: number;
  height: number;
}

function calcularAlturaEnPantalla(punto: { x: number; z: number }, y: number): number {
  const haciaLaCamara = (punto.x + punto.z) / Math.SQRT2;
  return y * Math.cos(ELEVACION_DE_LA_CAMARA) - haciaLaCamara * Math.sin(ELEVACION_DE_LA_CAMARA);
}

const ESQUINA_DEL_FONDO_DEL_SUELO = calcularAlturaEnPantalla(SUELO.fondo, 0);
const ESQUINA_DEL_FRENTE_DEL_SUELO = calcularAlturaEnPantalla(SUELO.frente, 0);
const BORDE_SUPERIOR_EN_PANTALLA = Math.max(
  calcularAlturaEnPantalla(
    FONDO_DE_LAS_ZONAS,
    ALTO_DE_PLATAFORMA + ALTO_MAXIMO_SOBRE_LA_PLATAFORMA,
  ),
  ESQUINA_DEL_FONDO_DEL_SUELO,
);
const BORDE_INFERIOR_EN_PANTALLA = calcularAlturaEnPantalla(SUELO.frente, -ALTO_DEL_SUELO);

const ANCHO_VISIBLE =
  (SUELO.frente.x - SUELO.fondo.x + SUELO.frente.z - SUELO.fondo.z) / Math.SQRT2 +
  MARGEN_EN_METROS * 2;
const ALTO_VISIBLE = BORDE_SUPERIOR_EN_PANTALLA - BORDE_INFERIOR_EN_PANTALLA + MARGEN_EN_METROS * 2;

export const ALTURA_DE_LA_MIRADA =
  (BORDE_SUPERIOR_EN_PANTALLA +
    BORDE_INFERIOR_EN_PANTALLA -
    ESQUINA_DEL_FONDO_DEL_SUELO -
    ESQUINA_DEL_FRENTE_DEL_SUELO) /
  2 /
  Math.cos(ELEVACION_DE_LA_CAMARA);

export function calcularZoomCompleto({ width, height }: Tamanio): number {
  return Math.min(width / ANCHO_VISIBLE, height / ALTO_VISIBLE);
}

export function calcularZoomMaximo({ width, height }: Tamanio): number {
  return Math.min(width, height) / METROS_VISIBLES_DE_CERCA;
}

export function calcularAcercamientoMaximo(tamanio: Tamanio): number {
  return Math.log(calcularZoomMaximo(tamanio) / calcularZoomCompleto(tamanio));
}
