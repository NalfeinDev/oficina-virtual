import { CENTRO_DEL_SUELO, SUELO } from '../configuracion/medidas';

export const GIRO_DE_FRENTE = Math.PI / 4;
export const GIRO_MAXIMO = (25 * Math.PI) / 180;

const MITAD_DEL_SUELO = {
  x: (SUELO.frente.x - SUELO.fondo.x) / 2,
  z: (SUELO.frente.z - SUELO.fondo.z) / 2,
};

export function limitarALaOficina(
  eje: 'x' | 'z',
  valor: number,
  zoom: number,
  zoomCompleto: number,
): number {
  const libertad = Math.max(0, 1 - zoomCompleto / zoom);
  const centro = CENTRO_DEL_SUELO[eje];
  const alcance = MITAD_DEL_SUELO[eje] * libertad;
  return limitar(valor, centro - alcance, centro + alcance);
}

export function limitar(valor: number, minimo: number, maximo: number): number {
  return Math.min(Math.max(valor, minimo), maximo);
}
