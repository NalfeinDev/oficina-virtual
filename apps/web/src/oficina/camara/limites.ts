import { CENTRO_DEL_SUELO, ELEVACION_DE_LA_CAMARA, SUELO } from '../configuracion/medidas';
import { ALTURA_DE_LA_MIRADA } from './encaje';

export const GIRO_DE_FRENTE = Math.PI / 4;
export const GIRO_MAXIMO = (25 * Math.PI) / 180;

const MITAD_DEL_SUELO = {
  x: (SUELO.frente.x - SUELO.fondo.x) / 2,
  z: (SUELO.frente.z - SUELO.fondo.z) / 2,
};

interface Punto {
  x: number;
  y: number;
  z: number;
}

export function bajarAlSuelo({ x, y, z }: Punto, giro: number): Punto {
  const avance = (y - ALTURA_DE_LA_MIRADA) / Math.tan(ELEVACION_DE_LA_CAMARA);
  return {
    x: x - Math.sin(giro) * avance,
    y: ALTURA_DE_LA_MIRADA,
    z: z - Math.cos(giro) * avance,
  };
}

export function limitarALaOficina({ x, y, z }: Punto, zoom: number, zoomCompleto: number): Punto {
  const libertad = Math.max(0, 1 - zoomCompleto / zoom);
  return {
    x: acercarA(CENTRO_DEL_SUELO.x, x, MITAD_DEL_SUELO.x * libertad),
    y,
    z: acercarA(CENTRO_DEL_SUELO.z, z, MITAD_DEL_SUELO.z * libertad),
  };
}

function acercarA(centro: number, valor: number, distanciaMaxima: number): number {
  return Math.min(Math.max(valor, centro - distanciaMaxima), centro + distanciaMaxima);
}
