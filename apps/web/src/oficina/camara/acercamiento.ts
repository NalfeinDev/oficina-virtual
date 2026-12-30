import type { PuntoDePantalla } from './suelo';

const PIXELES_POR_LINEA = 40;
const PIXELES_POR_PAGINA = 800;
const ACERCAMIENTO_POR_PIXEL = 0.0017;
const ACERCAMIENTO_POR_PIXEL_DE_PELLIZCO = 0.01;
const ACERCAMIENTO_MAXIMO_POR_PASO = 0.21;

type PasoDeRueda = Pick<WheelEvent, 'ctrlKey' | 'deltaMode' | 'deltaY'>;

export function calcularAcercamientoDeRueda(paso: PasoDeRueda): number {
  const porPixel = paso.ctrlKey ? ACERCAMIENTO_POR_PIXEL_DE_PELLIZCO : ACERCAMIENTO_POR_PIXEL;
  const cuanto = -medirRuedaEnPixeles(paso) * porPixel;
  return Math.sign(cuanto) * Math.min(Math.abs(cuanto), ACERCAMIENTO_MAXIMO_POR_PASO);
}

export function calcularAcercamientoDeDedos(
  antes: PuntoDePantalla,
  ahora: PuntoDePantalla,
  otroDedo: PuntoDePantalla,
): number {
  return Math.log(medirDistancia(ahora, otroDedo) / medirDistancia(antes, otroDedo));
}

function medirRuedaEnPixeles({ deltaMode, deltaY }: PasoDeRueda): number {
  if (deltaMode === WheelEvent.DOM_DELTA_LINE) return deltaY * PIXELES_POR_LINEA;
  if (deltaMode === WheelEvent.DOM_DELTA_PAGE) return deltaY * PIXELES_POR_PAGINA;
  return deltaY;
}

function medirDistancia(uno: PuntoDePantalla, otro: PuntoDePantalla): number {
  return Math.max(1, Math.hypot(uno.x - otro.x, uno.y - otro.y));
}
