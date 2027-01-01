import { cn } from 'cn';
import type { ReactNode } from 'react';

export interface PropiedadesTextoDeFila {
  nombre: string;
  detalle?: ReactNode;
  esDeUnDispositivo?: boolean;
}

export function TextoDeFila({
  nombre,
  detalle,
  esDeUnDispositivo = false,
}: PropiedadesTextoDeFila) {
  return (
    <span className="min-w-0 flex-1 text-base leading-6 font-normal">
      <span className={cn('block text-tinta', esDeUnDispositivo && 'truncate')}>{nombre}</span>
      {detalle && (
        <span className="block text-detalle text-tinta-suave md:text-sm md:leading-4 first-letter:uppercase">
          {detalle}
        </span>
      )}
    </span>
  );
}
