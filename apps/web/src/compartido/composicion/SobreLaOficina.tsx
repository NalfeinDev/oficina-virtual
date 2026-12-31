import type { ReactNode } from 'react';

import { FondoDeLaOficina } from './FondoDeLaOficina';

export function SobreLaOficina({ children }: { children: ReactNode }) {
  return (
    <main className="sobre-cristal relative isolate bg-pared text-lg text-tinta dark:scheme-dark">
      <FondoDeLaOficina />
      {children}
    </main>
  );
}
