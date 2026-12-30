import { type Size, useFrame } from '@react-three/fiber';
import type { RefObject } from 'react';
import { type Camera, Vector3 } from 'three';

import { ALTO_DE_PLATAFORMA } from '../configuracion/medidas';
import { elegirFormato, FORMATOS } from './formato-de-rotulo';
import { LUGARES_CON_ROTULO } from './lugares-con-rotulo';

const ESQUINAS_DELANTERAS = LUGARES_CON_ROTULO.map(({ avatar, esquinaDelantera: { x, z } }) => ({
  esDepartamento: avatar !== undefined,
  punta: new Vector3(x, ALTO_DE_PLATAFORMA, z),
}));
const enPantalla = new Vector3();

export function ColocarRotulos({ contenedor }: { contenedor: RefObject<HTMLElement | null> }) {
  useFrame(({ camera, size }) => {
    if (contenedor.current) colocar(contenedor.current, camera, size);
  });

  return null;
}

function colocar(contenedor: HTMLElement, camara: Camera & { zoom?: number }, tamanio: Size): void {
  camara.updateMatrixWorld();

  for (const [indice, { esDepartamento, punta }] of ESQUINAS_DELANTERAS.entries()) {
    const rotulo = contenedor.children[indice];
    if (!(rotulo instanceof HTMLElement)) continue;

    const formato = elegirFormato(esDepartamento, camara.zoom ?? 1);
    if (!formato) {
      rotulo.removeAttribute('data-formato');
      continue;
    }
    rotulo.setAttribute('data-formato', formato);
    enPantalla.copy(punta).project(camara);
    const x = ((enPantalla.x + 1) / 2) * tamanio.width;
    const y = ((1 - enPantalla.y) / 2) * tamanio.height - FORMATOS[formato].separacionDeLaPunta;
    rotulo.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
  }
}
