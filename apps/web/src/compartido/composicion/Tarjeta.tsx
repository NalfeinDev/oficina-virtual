import { cn } from 'cn';
import type { ReactNode } from 'react';

import { CRISTAL } from './cristal';

interface PropiedadesTarjeta {
  asomado?: ReactNode;
  children: ReactNode;
}

export function Tarjeta({ asomado, children }: PropiedadesTarjeta) {
  return (
    <div
      className={cn(
        'grid grid-cols-[minmax(0,27.5rem)] content-center-safe justify-center p-margen',
        asomado
          ? 'h-dvh grid-rows-[minmax(0,10.925rem)_auto] overflow-y-auto lateral:grid-rows-[minmax(0,13.8rem)_auto]'
          : 'min-h-dvh',
      )}
    >
      {asomado && (
        <div className="pointer-events-none relative z-10 [container-type:size]">{asomado}</div>
      )}
      <div
        data-tarjeta
        className={cn(
          'rounded-cristal px-6 py-8 shadow-superficie lateral:p-10 justo:py-5',
          CRISTAL,
        )}
      >
        {children}
      </div>
    </div>
  );
}
