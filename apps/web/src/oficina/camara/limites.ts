import { CENTRO_DEL_SUELO, SUELO } from '../configuracion/medidas';

export const GIRO_DE_FRENTE = Math.PI / 4;
export const GIRO_MAXIMO = (25 * Math.PI) / 180;

export const MITAD_DEL_SUELO = {
  x: (SUELO.frente.x - SUELO.fondo.x) / 2,
  z: (SUELO.frente.z - SUELO.fondo.z) / 2,
};

export function limitarALaOficina(
  eje: 'x' | 'z',
  valor: number,
  zoom: number,
  zoomCompleto: number,
  alcanceDeCerca = MITAD_DEL_SUELO,
): number {
  const centro = CENTRO_DEL_SUELO[eje];
  const alcance = alcanceDeCerca[eje] * calcularLibertad(zoom, zoomCompleto);
  return limitar(valor, centro - alcance, centro + alcance);
}

export function calcularLibertad(zoom: number, zoomCompleto: number): number {
  return Math.max(0, 1 - zoomCompleto / zoom);
}

export function limitar(valor: number, minimo: number, maximo: number): number {
  return Math.min(Math.max(valor, minimo), maximo);
}
