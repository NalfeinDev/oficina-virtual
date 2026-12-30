import { type RootState, useFrame } from '@react-three/fiber';
import type { RefObject } from 'react';
import { Vector3 } from 'three';

import { LUGARES_CON_ROTULO } from './lugares-con-rotulo';
import { situarRotulo } from './posicion-de-rotulo';

const enPantalla = new Vector3();

export function useColocacionDeRotulos(contenedor: RefObject<HTMLElement | null>): void {
  useFrame(({ camera, size }) => {
    if (contenedor.current) colocarRotulos(contenedor.current, camera, size);
  });
}

function colocarRotulos(
  contenedor: HTMLElement,
  camara: RootState['camera'],
  tamanio: RootState['size'],
): void {
  camara.updateMatrixWorld();

  for (const [indice, lugar] of LUGARES_CON_ROTULO.entries()) {
    const rotulo = contenedor.children[indice];
    if (!(rotulo instanceof HTMLElement)) continue;

    const formato = situarRotulo(enPantalla, lugar, camara, tamanio);
    if (!formato) {
      rotulo.removeAttribute('data-formato');
      continue;
    }
    if (rotulo.dataset['formato'] !== formato) rotulo.dataset['formato'] = formato;
    rotulo.style.transform = `translate(${enPantalla.x}px, ${enPantalla.y}px) translate(-50%, -100%)`;
  }
}
