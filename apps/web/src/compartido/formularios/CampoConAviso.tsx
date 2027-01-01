import type { ReactNode } from 'react';

import { AvisoDelFormulario } from './AvisoDelFormulario';

interface PropiedadesCampoConAviso {
  aviso: string | undefined;
  children: ReactNode;
}

export function CampoConAviso({ aviso, children }: PropiedadesCampoConAviso) {
  return (
    <div>
      {children}
      <AvisoDelFormulario mensaje={aviso} />
    </div>
  );
}
