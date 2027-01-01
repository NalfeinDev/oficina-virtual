import type { ReactNode } from 'react';

interface PropiedadesAcceso {
  nombre: string;
  marca: string | undefined;
  detalles: string;
  children?: ReactNode;
}

export function Acceso({ nombre, marca, detalles, children }: PropiedadesAcceso) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <div className="min-w-0 text-base leading-6">
        <p className="flex flex-wrap items-center gap-x-2 font-bold">
          {nombre}
          {marca && (
            <span className="rounded-full bg-principal px-2.5 text-sm leading-6 text-superficie">
              {marca}
            </span>
          )}
        </p>
        <p className="text-tinta-suave">{detalles}</p>
      </div>
      {children}
    </div>
  );
}
