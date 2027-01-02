import { type ReactNode, useRef } from 'react';

import { useBajarAlArrastrar } from './useBajarAlArrastrar';
import { useLoQueFaltaPorVer } from './useLoQueFaltaPorVer';

export function ListaQueSeDesplaza({ children }: { children: ReactNode }) {
  const lista = useRef<HTMLDivElement>(null);
  const { hayArriba, hayAbajo } = useLoQueFaltaPorVer(lista);
  useBajarAlArrastrar(lista);

  return (
    <div
      ref={lista}
      data-arriba={hayArriba || undefined}
      data-abajo={hayAbajo || undefined}
      className="barra-al-pasar se-desvanece -mx-4 max-h-60 min-h-0 overflow-y-auto overscroll-contain px-4"
    >
      <div>{children}</div>
    </div>
  );
}
