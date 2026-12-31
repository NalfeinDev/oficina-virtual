import type { ReactNode } from 'react';

import { SobreLaOficina } from './SobreLaOficina';
import { Tarjeta } from './Tarjeta';

export function Esperando({ children }: { children: ReactNode }) {
  return (
    <SobreLaOficina>
      <Tarjeta>
        <output className="block text-center">{children}</output>
      </Tarjeta>
    </SobreLaOficina>
  );
}
