import type { ReactNode } from 'react';

import { AvisoDelFormulario } from './AvisoDelFormulario';
import { useALaVista } from './useALaVista';

interface PropiedadesCampoConAviso {
  aviso: string | undefined;
  children: ReactNode;
}

export function CampoConAviso({ aviso, children }: PropiedadesCampoConAviso) {
  return (
    <div {...useALaVista(aviso)} className="scroll-my-4">
      {children}
      <AvisoDelFormulario mensaje={aviso} />
    </div>
  );
}
