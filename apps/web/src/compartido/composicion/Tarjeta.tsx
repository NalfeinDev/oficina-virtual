import { cn } from 'cn';
import type { ReactNode } from 'react';

import { CRISTAL } from './cristal';

interface PropiedadesTarjeta {
  asomado?: ReactNode;
  esAncha?: boolean;
  children: ReactNode;
}

export function Tarjeta({ asomado, esAncha = false, children }: PropiedadesTarjeta) {
  return (
    <div
      className={cn(
        'grid grid-cols-[minmax(0,27.5rem)] content-center-safe justify-center p-margen',
        esAncha && 'lateral:grid-cols-[minmax(0,60rem)]',
        'min-h-svh md:min-h-dvh',
        asomado &&
          'grid-rows-[10.925rem_auto] md:h-dvh md:min-h-0 md:grid-rows-[minmax(0,10.925rem)_auto] md:overflow-y-auto lateral:grid-rows-[minmax(0,13.8rem)_auto] has-[[data-personaje]_[data-sin-ilustracion]]:grid-rows-[0_auto]!',
      )}
    >
      {asomado && (
        <div
          data-personaje
          className="pointer-events-none relative z-10 [container-type:size] has-data-sin-ilustracion:hidden"
        >
          {asomado}
        </div>
      )}
      <div
        data-tarjeta
        className={cn(
          'rounded-cristal px-6 py-4 shadow-superficie md:py-8 lateral:p-10',
          asomado && 'row-start-2',
          !esAncha && 'md:justo:py-4',
          CRISTAL,
        )}
      >
        {children}
      </div>
    </div>
  );
}
