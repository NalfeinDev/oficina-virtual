import { cn } from 'cn';
import type { ReactNode } from 'react';

interface PropiedadesApartadoDelPaso {
  titulo: string;
  linea: string;
  className: string;
  children: ReactNode;
}

export function ApartadoDelPaso({
  titulo,
  linea,
  className,
  children,
}: PropiedadesApartadoDelPaso) {
  return (
    <section className={cn('flex flex-col gap-4', className)}>
      <div>
        <h2 className="text-xl font-extrabold">{titulo}</h2>
        <p className="text-base leading-6 text-tinta-suave">{linea}</p>
      </div>
      {children}
    </section>
  );
}
