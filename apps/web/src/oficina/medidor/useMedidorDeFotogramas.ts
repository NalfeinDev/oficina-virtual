import { type RefObject, useEffect } from 'react';

import { medirFotogramas } from './medir-fotogramas';

export function useMedidorDeFotogramas(texto: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const escribir = (resumen: string) => {
      if (texto.current) texto.current.textContent = resumen;
    };
    return medirFotogramas(escribir);
  }, [texto]);
}
