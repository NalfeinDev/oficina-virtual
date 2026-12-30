import { type Size, useFrame } from '@react-three/fiber';
import type { RefObject } from 'react';
import { type Camera, Vector3 } from 'three';

import { ALTO_DE_PLATAFORMA } from '../configuracion/medidas';
import {
  calcularMetrosHastaLaEsquina,
  elegirFormato,
  FORMATOS,
  type FormatoDeRotulo,
} from './formato-de-rotulo';
import { type LugarConRotulo, LUGARES_CON_ROTULO } from './lugares-con-rotulo';

const enPantalla = new Vector3();

export function ColocarRotulos({ contenedor }: { contenedor: RefObject<HTMLElement | null> }) {
  useFrame(({ camera, size }) => {
    if (contenedor.current) colocarTodos(contenedor.current, camera, size);
  });

  return null;
}

function colocarTodos(contenedor: HTMLElement, camara: Camera, tamanio: Size): void {
  const zoom = 'zoom' in camara && typeof camara.zoom === 'number' ? camara.zoom : 1;
  camara.updateMatrixWorld();

  for (const [indice, lugar] of LUGARES_CON_ROTULO.entries()) {
    const rotulo = contenedor.children[indice];
    if (!(rotulo instanceof HTMLElement)) continue;

    const formato = elegirFormato(lugar.avatar !== undefined, zoom);
    if (formato) proyectar(lugar, calcularMetrosHastaLaEsquina(formato, zoom), camara, tamanio);
    if (!formato || !asomaEnLaVentana(formato, tamanio)) {
      rotulo.removeAttribute('data-formato');
      continue;
    }
    if (rotulo.dataset['formato'] !== formato) rotulo.dataset['formato'] = formato;
    rotulo.style.transform = `translate(${enPantalla.x}px, ${enPantalla.y}px) translate(-50%, -100%)`;
  }
}

function proyectar(lugar: LugarConRotulo, metros: number, camara: Camera, tamanio: Size): void {
  const { x, z } = lugar.esquinaDelantera;
  enPantalla.set(x - metros, ALTO_DE_PLATAFORMA, z - metros).project(camara);
  enPantalla.x = ((enPantalla.x + 1) / 2) * tamanio.width;
  enPantalla.y = ((1 - enPantalla.y) / 2) * tamanio.height;
}

function asomaEnLaVentana(formato: FormatoDeRotulo, { width, height }: Size): boolean {
  const { ancho, alto } = FORMATOS[formato];
  const { x, y } = enPantalla;
  return x > -ancho / 2 && x < width + ancho / 2 && y > 0 && y < height + alto;
}
