import {
  ALTO_MAXIMO_SOBRE_LA_PLATAFORMA,
  ANCHO_DE_PASILLO,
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

const LO_QUE_ASOMA_DELANTE =
  ALTO_MAXIMO_SOBRE_LA_PLATAFORMA * Math.cos(ELEVACION_DE_LA_CAMARA) -
  ANCHO_DE_PASILLO * Math.SQRT2 * Math.sin(ELEVACION_DE_LA_CAMARA);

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

export function calcularSeparacion(formato: FormatoDeRotulo, pixelesPorMetro: number): number {
  return Math.max(FORMATOS[formato].separacionDeLaPunta, LO_QUE_ASOMA_DELANTE * pixelesPorMetro);
}

export function calcularMetrosHastaLaEsquina(
  formato: FormatoDeRotulo,
  pixelesPorMetro: number,
): number {
  const separacionEnMetros = calcularSeparacion(formato, pixelesPorMetro) / pixelesPorMetro;
  return separacionEnMetros / Math.sin(ELEVACION_DE_LA_CAMARA) / Math.SQRT2;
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
