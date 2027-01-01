import type { ReactNode } from 'react';

interface PropiedadesAcceso {
  nombre: string;
  marca: string | undefined;
  detalles: string;
  sitio?: string | null;
  children?: ReactNode;
}

export function Acceso({ nombre, marca, detalles, sitio, children }: PropiedadesAcceso) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-2">
      <div className="min-w-0 text-base leading-6">
        <p className="flex flex-wrap items-center gap-x-2 font-bold">
          {nombre}
          {marca && (
            <span className="rounded-full bg-principal-suave px-2 text-sm leading-6 text-principal">
              {marca}
            </span>
          )}
        </p>
        <p className="text-tinta-suave">{detalles}</p>
        {sitio && <p className="text-tinta-suave first-letter:uppercase">{sitio}</p>}
      </div>
      {children}
    </div>
  );
}
