import { ELEVACION_DE_LA_CAMARA, LADO_DE_ZONA } from '../configuracion/medidas';

/** En píxeles. `separacion` es la distancia de la punta delantera de la zona al rótulo. */
interface Formato {
  ancho: number;
  alto: number;
  separacion: number;
}

export const FORMATOS = {
  completo: { ancho: 164, alto: 40, separacion: 42 },
  corto: { ancho: 60, alto: 24, separacion: 15 },
} as const satisfies Record<string, Formato>;

export type FormatoDeRotulo = keyof typeof FORMATOS;

/** Con la oficina pequeña solo queda sitio para el nombre del personaje. */
export function elegirFormato(pixelesPorMetro: number): FormatoDeRotulo {
  return cabeEnLaZona(FORMATOS.completo, pixelesPorMetro) ? 'completo' : 'corto';
}

/** En pantalla la zona es un rombo: se estrecha hacia arriba y hacia abajo. */
export function cabeEnLaZona(formato: Formato, pixelesPorMetro: number): boolean {
  const { ancho, alto, separacion } = formato;
  const proporcion = Math.sin(ELEVACION_DE_LA_CAMARA);
  const altoDelRombo = LADO_DE_ZONA * Math.SQRT2 * pixelesPorMetro * proporcion;
  const calcularAnchoA = (distanciaALaPunta: number) => (distanciaALaPunta * 2) / proporcion;
  const anchoAbajo = calcularAnchoA(separacion);
  const anchoArriba = calcularAnchoA(altoDelRombo - separacion - alto);

  return ancho <= Math.min(anchoAbajo, anchoArriba);
}
