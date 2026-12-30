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

export function situarRotulo(
  enPantalla: Vector3,
  lugar: LugarConRotulo,
  camara: Camera,
  tamanio: Tamanio,
): FormatoDeRotulo | undefined {
  const zoom = 'zoom' in camara && typeof camara.zoom === 'number' ? camara.zoom : 1;
  const formato = elegirFormato(lugar.avatar !== undefined, zoom);
  if (!formato) return undefined;

  const metros = calcularMetrosHastaLaEsquina(formato, zoom);
  const { x, z } = lugar.esquinaDelantera;
  enPantalla.set(x - metros, ALTO_DE_PLATAFORMA, z - metros).project(camara);
  enPantalla.x = ((enPantalla.x + 1) / 2) * tamanio.width;
  enPantalla.y = ((1 - enPantalla.y) / 2) * tamanio.height;
  return asomaEnLaVentana(enPantalla, formato, tamanio) ? formato : undefined;
}

export function asomaEnLaVentana(
  { x, y }: { x: number; y: number },
  formato: FormatoDeRotulo,
  { width, height }: Tamanio,
): boolean {
  const { ancho, alto } = FORMATOS[formato];
  return x > -ancho / 2 && x < width + ancho / 2 && y > 0 && y < height + alto;
}
