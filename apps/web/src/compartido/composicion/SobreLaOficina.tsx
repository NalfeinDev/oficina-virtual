import { cn } from 'cn';
import type { ReactNode } from 'react';

import { SOBRE_LA_OFICINA } from './cristal';
import { FondoDeLaOficina } from './FondoDeLaOficina';

export function SobreLaOficina({ children }: { children: ReactNode }) {
  return (
    <main className={cn(SOBRE_LA_OFICINA, 'relative')}>
      <FondoDeLaOficina />
      {children}
    </main>
  );
}
