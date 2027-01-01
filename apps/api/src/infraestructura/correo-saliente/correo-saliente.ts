import type { Imagen } from './imagenes.js';

export interface Carta {
  para: string;
  deParteDe: string;
  asunto: string;
  texto: string;
  html: string;
  imagenes: Imagen[];
}

export abstract class CorreoSaliente {
  abstract enviar(carta: Carta): Promise<void>;
}
