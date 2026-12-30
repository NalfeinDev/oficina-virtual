import { DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';
import { type Size, useFrame } from '@react-three/fiber';
import type { RefObject } from 'react';
import { type Camera, Vector3 } from 'three';

import { calcularZoomCompleto } from '../camara/encaje';
import { ALTO_DE_PLATAFORMA, LADO_DE_ZONA } from '../configuracion/medidas';
import { calcularCentroDeZona } from '../configuracion/plano';
import { elegirFormato, FORMATOS } from './formato-de-rotulo';

const PUNTAS_DELANTERAS = DEPARTAMENTOS.map((id) => {
  const { x, z } = calcularCentroDeZona(id);
  return new Vector3(x + LADO_DE_ZONA / 2, ALTO_DE_PLATAFORMA, z + LADO_DE_ZONA / 2);
});
const enPantalla = new Vector3();

export function ColocarRotulos({ contenedor }: { contenedor: RefObject<HTMLElement | null> }) {
  useFrame(({ camera, size }) => {
    if (contenedor.current) colocar(contenedor.current, camera, size);
  });

  return null;
}

function colocar(contenedor: HTMLElement, camara: Camera, tamanio: Size): void {
  const formato = elegirFormato(calcularZoomCompleto(tamanio));
  contenedor.setAttribute('data-formato', formato);
  camara.updateMatrixWorld();

  for (const [indice, punta] of PUNTAS_DELANTERAS.entries()) {
    const rotulo = contenedor.children[indice];
    if (!(rotulo instanceof HTMLElement)) continue;
    enPantalla.copy(punta).project(camara);
    const x = ((enPantalla.x + 1) / 2) * tamanio.width;
    const y = ((1 - enPantalla.y) / 2) * tamanio.height - FORMATOS[formato].separacionDeLaPunta;
    rotulo.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
  }
}
