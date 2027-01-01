import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { useFrame } from '@react-three/fiber';
import type { RefObject } from 'react';
import { Vector3 } from 'three';

import { MEDIDAS_DEL_PANEL } from '../../compartido/panel/medidas-del-panel';
import type { FormatoDeRotulo } from './formato-de-rotulo';
import { type LugarConRotulo, LUGARES_CON_ROTULO } from './lugares-con-rotulo';
import { type Barra, situarRotulo } from './posicion-de-rotulo';

const enPantalla = new Vector3();

export interface OpcionesDeColocacion {
  contenedor: RefObject<HTMLElement | null>;
  elegido: Departamento | undefined;
  barra: Barra;
}

export function useColocacionDeRotulos({ contenedor, elegido, barra }: OpcionesDeColocacion): void {
  useFrame(({ camera, size }) => {
    if (!contenedor.current) return;
    camera.updateMatrixWorld();
    const esMovil = size.width < MEDIDAS_DEL_PANEL.anchoDeOrdenador;
    colocarRotulos(contenedor.current, (lugar) =>
      esMovil && elegido && lugar.id !== elegido
        ? undefined
        : situarRotulo(enPantalla, lugar, camera, size, esMovil ? barra : undefined),
    );
  });
}

function colocarRotulos(
  contenedor: HTMLElement,
  situar: (lugar: LugarConRotulo) => FormatoDeRotulo | undefined,
): void {
  for (const [indice, lugar] of LUGARES_CON_ROTULO.entries()) {
    const rotulo = contenedor.children[indice];
    if (!(rotulo instanceof HTMLElement)) continue;

    const formato = situar(lugar);
    if (!formato) {
      rotulo.removeAttribute('data-formato');
      continue;
    }
    if (rotulo.dataset['formato'] !== formato) rotulo.dataset['formato'] = formato;
    rotulo.style.transform = `translate(${enPantalla.x}px, ${enPantalla.y}px) translate(-50%, -100%)`;
  }
}
