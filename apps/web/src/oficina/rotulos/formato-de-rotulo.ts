import {
  ELEVACION_DE_LA_CAMARA,
  FONDO_DE_ZONA_COMUN,
  LADO_DE_ZONA,
} from '../configuracion/medidas';

interface FormatoEnPixeles {
  ancho: number;
  alto: number;
  separacionDeLaPunta: number;
}

export const FORMATOS = {
  completo: { ancho: 164, alto: 40, separacionDeLaPunta: 42 },
  corto: { ancho: 60, alto: 24, separacionDeLaPunta: 15 },
  discreto: { ancho: 96, alto: 20, separacionDeLaPunta: 30 },
} as const satisfies Record<string, FormatoEnPixeles>;

export type FormatoDeRotulo = keyof typeof FORMATOS;

export function elegirFormato(
  esDepartamento: boolean,
  pixelesPorMetro: number,
): FormatoDeRotulo | undefined {
  if (esDepartamento) {
    return cabeEnLaZona(FORMATOS.completo, LADO_DE_ZONA, pixelesPorMetro) ? 'completo' : 'corto';
  }
  return cabeEnLaZona(FORMATOS.discreto, FONDO_DE_ZONA_COMUN, pixelesPorMetro)
    ? 'discreto'
    : undefined;
}

export function cabeEnLaZona(
  formato: FormatoEnPixeles,
  ladoMenor: number,
  pixelesPorMetro: number,
): boolean {
  const { ancho, alto, separacionDeLaPunta } = formato;
  const proporcion = Math.sin(ELEVACION_DE_LA_CAMARA);
  const altoDelRombo = ladoMenor * Math.SQRT2 * pixelesPorMetro * proporcion;
  const calcularAnchoA = (distanciaALaPunta: number) => (distanciaALaPunta * 2) / proporcion;
  const anchoAbajo = calcularAnchoA(separacionDeLaPunta);
  const anchoArriba = calcularAnchoA(altoDelRombo - separacionDeLaPunta - alto);

  return ancho <= Math.min(anchoAbajo, anchoArriba);
}
