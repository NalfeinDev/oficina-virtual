import { cn } from 'cn';
import type { ReactNode } from 'react';

interface PropiedadesTarjetaConPersonaje {
  personaje: ReactNode;
  children: ReactNode;
  className: string;
}

export function TarjetaConPersonaje({
  personaje,
  children,
  className,
}: PropiedadesTarjetaConPersonaje) {
  return (
    <div
      className={cn(
        'grid grid-cols-[minmax(0,30rem)] grid-rows-[repeat(2,minmax(0,min(13.5rem,46vw)))_auto] content-center-safe justify-center overflow-y-auto bajo:grid-cols-[minmax(0,40rem)]',
        className,
      )}
    >
      <div
        data-tarjeta
        className="cristal col-start-1 row-span-2 row-start-2 animate-tarjeta rounded-cristal shadow-superficie motion-reduce:animate-none"
      />
      <div className="relative col-start-1 row-span-2 row-start-1 animate-asomarse motion-reduce:animate-none">
        {personaje}
      </div>
      <div className="relative col-start-1 row-start-3 animate-tarjeta px-6 pt-3 pb-6 motion-reduce:animate-none lateral:px-10 lateral:pb-10 bajo:pt-2 bajo:pb-6">
        {children}
      </div>
    </div>
  );
}
