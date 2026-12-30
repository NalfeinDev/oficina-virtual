import { ELEVACION_DE_LA_CAMARA, LADO_DE_ZONA } from '../configuracion/medidas';

interface FormatoEnPixeles {
  ancho: number;
  alto: number;
  separacionDeLaPunta: number;
}

export const FORMATOS = {
  completo: { ancho: 164, alto: 40, separacionDeLaPunta: 42 },
  corto: { ancho: 60, alto: 24, separacionDeLaPunta: 15 },
} as const satisfies Record<string, FormatoEnPixeles>;

export type FormatoDeRotulo = keyof typeof FORMATOS;

export function elegirFormato(pixelesPorMetro: number): FormatoDeRotulo {
  return cabeEnLaZona(FORMATOS.completo, pixelesPorMetro) ? 'completo' : 'corto';
}

export function cabeEnLaZona(formato: FormatoEnPixeles, pixelesPorMetro: number): boolean {
  const { ancho, alto, separacionDeLaPunta } = formato;
  const proporcion = Math.sin(ELEVACION_DE_LA_CAMARA);
  const altoDelRombo = LADO_DE_ZONA * Math.SQRT2 * pixelesPorMetro * proporcion;
  const calcularAnchoA = (distanciaALaPunta: number) => (distanciaALaPunta * 2) / proporcion;
  const anchoAbajo = calcularAnchoA(separacionDeLaPunta);
  const anchoArriba = calcularAnchoA(altoDelRombo - separacionDeLaPunta - alto);

  return ancho <= Math.min(anchoAbajo, anchoArriba);
}
