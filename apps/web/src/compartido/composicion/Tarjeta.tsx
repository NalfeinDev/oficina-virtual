import type { ReactNode } from 'react';

export function Tarjeta({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh grid-cols-[minmax(0,var(--spacing-formulario))] content-center-safe justify-center p-margen">
      <div
        data-tarjeta
        className="cristal rounded-cristal px-6 py-8 shadow-superficie lateral:p-10 bajo:py-5"
      >
        {children}
      </div>
    </div>
  );
}
