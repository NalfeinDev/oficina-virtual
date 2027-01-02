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
      className="barra-al-pasar se-desvanece -mx-4 flex flex-col px-4 lateral:min-h-44 lateral:grow lateral:basis-0 lateral:overflow-y-auto lateral:group-has-data-[caja=abierta]/dia:min-h-0"
    >
      <div className="flex shrink-0 grow flex-col">{children}</div>
    </div>
  );
}
