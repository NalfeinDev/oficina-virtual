import { ELEVACION_DE_LA_CAMARA } from '../configuracion/medidas';
import { ALTURA_DE_LA_MIRADA } from './encaje';

const DISTANCIA = 60;
const DISTANCIA_EN_PLANTA = DISTANCIA * Math.cos(ELEVACION_DE_LA_CAMARA);
const ALTURA = ALTURA_DE_LA_MIRADA + DISTANCIA * Math.sin(ELEVACION_DE_LA_CAMARA);

export interface PuntoDePantalla {
  x: number;
  y: number;
}

export interface PuntoDelSuelo {
  x: number;
  z: number;
}

export function llevarAlSuelo({ x, y }: PuntoDePantalla, giro: number): PuntoDelSuelo {
  const haciaLaCamara = y / Math.sin(ELEVACION_DE_LA_CAMARA);
  const [seno, coseno] = [Math.sin(giro), Math.cos(giro)];
  return { x: x * coseno + haciaLaCamara * seno, z: haciaLaCamara * coseno - x * seno };
}

export function calcularPosicionDeLaCamara(mirada: PuntoDelSuelo, giro: number) {
  return {
    x: mirada.x + Math.sin(giro) * DISTANCIA_EN_PLANTA,
    y: ALTURA,
    z: mirada.z + Math.cos(giro) * DISTANCIA_EN_PLANTA,
  };
}
