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
        asomado
          ? 'h-dvh grid-rows-[minmax(0,10.925rem)_auto] overflow-y-auto lateral:grid-rows-[minmax(0,13.8rem)_auto] has-[[data-personaje]_[data-sin-ilustracion]]:grid-rows-[0_auto]!'
          : 'min-h-dvh',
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
          'rounded-cristal px-6 py-8 shadow-superficie lateral:p-10',
          asomado && 'row-start-2',
          !esAncha && 'justo:py-5',
          CRISTAL,
        )}
      >
        {children}
      </div>
    </div>
  );
}
