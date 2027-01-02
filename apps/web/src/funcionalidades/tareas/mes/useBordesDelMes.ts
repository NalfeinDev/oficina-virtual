import type { RefObject } from 'react';

import { type Punto, type Sentido, useEnElBorde } from '../mover/useEnElBorde';

const PX_DEL_BORDE = 16;
export const MS_EN_EL_BORDE = 800;

export function useBordesDelMes(
  tabla: RefObject<HTMLElement | null>,
  alPasar: (sentido: Sentido) => void,
) {
  useEnElBorde({
    cada: MS_EN_EL_BORDE,
    leer: (punto) => leerBorde(tabla.current, punto),
    hacer: alPasar,
  });
}

function leerBorde(tabla: HTMLElement | null, { clientX, clientY }: Punto): Sentido | undefined {
  const caja = tabla?.getBoundingClientRect();
  if (!caja || clientY < caja.top || clientY > caja.bottom) return undefined;
  if (Math.abs(clientX - caja.left) <= PX_DEL_BORDE) return -1;
  if (Math.abs(clientX - caja.right) <= PX_DEL_BORDE) return 1;
  return undefined;
}
