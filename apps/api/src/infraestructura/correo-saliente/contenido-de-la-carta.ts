import type { Firmante } from './firmantes.js';
import type { Dibujo } from './imagenes.js';

export interface Boton {
  tipo: 'boton';
  texto: string;
  enlace: string;
  nota?: string;
}

export interface Recuadro {
  tipo: 'recuadro';
  lineas: string[];
  nota?: string | undefined;
}

export type Bloque =
  { tipo: 'frase'; texto: string } | { tipo: 'siNoHasSidoTu'; texto: string } | Recuadro | Boton;

export interface ContenidoDeLaCarta {
  asunto: string;
  firma: Firmante;
  dibujo?: Dibujo;
  titulo: string;
  bloques: Bloque[];
  despedida: string;
  pie: string[];
}

export const SI_NO_HAS_SIDO_TU = '¿No has sido tú?';
