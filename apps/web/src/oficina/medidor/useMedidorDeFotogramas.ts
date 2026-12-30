import { type RefObject, useEffect } from 'react';

import { medirFotogramas } from './medir-fotogramas';

export function useMedidorDeFotogramas(texto: RefObject<HTMLElement | null>): void {
  useEffect(() => medirFotogramas((resumen) => texto.current?.replaceChildren(resumen)), [texto]);
}
