import type { RefObject } from 'react';

import { type Punto, type Sentido, useEnElBorde } from '../mover/useEnElBorde';

const PX_DEL_BORDE = 32;
const PX_POR_PASO = 6;
export const MS_ENTRE_PASOS = 16;

export function useBajarAlArrastrar(lista: RefObject<HTMLElement | null>) {
  useEnElBorde({
    cada: MS_ENTRE_PASOS,
    leer: (punto) => leerBorde(lista.current, punto),
    hacer: (sentido) => lista.current?.scrollBy({ top: sentido * PX_POR_PASO }),
  });
}

function leerBorde(lista: HTMLElement | null, { clientX, clientY }: Punto): Sentido | undefined {
  const caja = lista?.getBoundingClientRect();
  if (!caja || clientX < caja.left || clientX > caja.right) return undefined;
  if (Math.abs(clientY - caja.top) <= PX_DEL_BORDE) return -1;
  if (Math.abs(clientY - caja.bottom) <= PX_DEL_BORDE) return 1;
  return undefined;
}
