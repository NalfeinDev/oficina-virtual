import { cn } from 'cn';
import { type ReactNode, useId } from 'react';

interface PropiedadesBloque {
  titulo: string;
  accion?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function Bloque({ titulo, accion, className, children }: PropiedadesBloque) {
  const id = useId();

  return (
    <section aria-labelledby={id} className={cn('flex flex-col gap-2', className)}>
      <div className="flex items-center justify-between lateral:h-8">
        <h2 id={id} className="text-lg leading-6 font-extrabold">
          {titulo}
        </h2>
        {accion}
      </div>
      {children}
    </section>
  );
}
