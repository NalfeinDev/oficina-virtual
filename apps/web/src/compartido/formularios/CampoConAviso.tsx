import type { ReactNode } from 'react';

import { AvisoDelFormulario } from './AvisoDelFormulario';

interface PropiedadesCampoConAviso {
  aviso: string | undefined;
  children: ReactNode;
}

export function CampoConAviso({ aviso, children }: PropiedadesCampoConAviso) {
  return (
    <div data-con-aviso className="group flex flex-col">
      {children}
      <div className="min-h-aviso group-has-aria-invalid:min-h-mensaje justo:min-h-mensaje">
        <AvisoDelFormulario mensaje={aviso} />
      </div>
    </div>
  );
}
