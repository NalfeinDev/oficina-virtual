import type { Camera, Vector3 } from 'three';

import { ALTO_DE_PLATAFORMA } from '../configuracion/medidas';
import {
  calcularMetrosHastaLaEsquina,
  elegirFormato,
  FORMATOS,
  type FormatoDeRotulo,
} from './formato-de-rotulo';
import type { LugarConRotulo } from './lugares-con-rotulo';

interface Tamanio {
  width: number;
  height: number;
}

export interface Barra {
  ancho: number;
  alto: number;
}

export function situarRotulo(
  enPantalla: Vector3,
  lugar: LugarConRotulo,
  camara: Camera & { zoom: number },
  tamanio: Tamanio,
  barra?: Barra,
): FormatoDeRotulo | undefined {
  const { zoom } = camara;
  const formato = elegirFormato(lugar.avatar !== undefined, zoom);
  if (!formato) return undefined;

  const metros = calcularMetrosHastaLaEsquina(formato, zoom);
  const { x, z } = lugar.esquinaDelantera;
  enPantalla.set(x - metros, ALTO_DE_PLATAFORMA, z - metros).project(camara);
  enPantalla.x = ((enPantalla.x + 1) / 2) * tamanio.width;
  enPantalla.y = ((1 - enPantalla.y) / 2) * tamanio.height;
  const seVe = barra
    ? cabeALaVista(enPantalla, formato, tamanio, barra)
    : asomaEnLaVentana(enPantalla, formato, tamanio);
  return seVe ? formato : undefined;
}

export function asomaEnLaVentana(
  { x, y }: { x: number; y: number },
  formato: FormatoDeRotulo,
  { width, height }: Tamanio,
): boolean {
  const { ancho, alto } = FORMATOS[formato];
  return x > -ancho / 2 && x < width + ancho / 2 && y > 0 && y < height + alto;
}

export function cabeALaVista(
  { x, y }: { x: number; y: number },
  formato: FormatoDeRotulo,
  { width, height }: Tamanio,
  barra: Barra,
): boolean {
  const { ancho, alto } = FORMATOS[formato];
  const izquierda = x - ancho / 2;
  const arriba = y - alto;
  const estaBajoLaBarra = izquierda < barra.ancho && arriba < barra.alto;
  return !estaBajoLaBarra && izquierda >= 0 && x + ancho / 2 <= width && arriba >= 0 && y <= height;
}
