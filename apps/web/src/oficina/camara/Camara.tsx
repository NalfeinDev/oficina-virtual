import { type OpcionesDeLaCamara, useCamaraOficina } from './useCamaraOficina';

export function Camara(opciones: OpcionesDeLaCamara) {
  useCamaraOficina(opciones);

  return null;
}
