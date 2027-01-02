import { cn } from 'cn';
import type { ReactNode } from 'react';

import { CRISTAL } from '../../../compartido/composicion/cristal';

interface PropiedadesMarcoDelMes {
  alLado: ReactNode;
  children: ReactNode;
}

export function MarcoDelMes({ alLado, children }: PropiedadesMarcoDelMes) {
  return (
    <div className="flex min-h-dvh justify-center lateral:h-dvh lateral:min-h-160 lateral:p-margen">
      <div
        className={cn(
          'flex w-full max-w-340 flex-col gap-6 p-4 shadow-superficie max-lateral:min-h-dvh lateral:flex-row lateral:gap-8 lateral:rounded-cristal lateral:p-8 lateral:justo:gap-6 lateral:justo:p-6',
          CRISTAL,
        )}
      >
        <div className="flex min-w-0 grow flex-col gap-6 lateral:justo:gap-4">{children}</div>
        {alLado}
      </div>
    </div>
  );
}
