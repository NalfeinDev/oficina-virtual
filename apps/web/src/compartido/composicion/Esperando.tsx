import type { ReactNode } from 'react';

import { SobreLaOficina } from './SobreLaOficina';

export function Esperando({ children }: { children: ReactNode }) {
  return (
    <SobreLaOficina>
      <output className="block text-center">{children}</output>
    </SobreLaOficina>
  );
}
