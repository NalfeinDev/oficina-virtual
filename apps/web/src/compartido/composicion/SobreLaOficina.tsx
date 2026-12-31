import type { ReactNode } from 'react';

import { FondoDeLaOficina } from './FondoDeLaOficina';

export function SobreLaOficina({ children }: { children: ReactNode }) {
  return (
    <main className="relative isolate flex min-h-dvh flex-col bg-pared text-lg text-tinta lateral:items-center lateral:justify-center lateral:p-8">
      <FondoDeLaOficina />
      <div className="relative -mt-5 flex flex-1 flex-col items-center rounded-t-base bg-superficie px-6 pt-8 pb-6 lateral:mt-0 lateral:w-formulario lateral:flex-none lateral:rounded-base lateral:p-10 lateral:shadow-superficie max-lateral:bajo:mt-0 max-lateral:bajo:pt-4">
        <div className="w-full max-w-formulario">{children}</div>
      </div>
    </main>
  );
}
