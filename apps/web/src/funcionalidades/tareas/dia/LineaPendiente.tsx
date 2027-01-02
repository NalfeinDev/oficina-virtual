import { cn } from 'cn';
import type { ReactNode } from 'react';

import { NombreQueAbre } from '../ficha/NombreQueAbre';
import { LEVANTADA, useCoger } from '../mover/useCoger';
import type { Tarea } from '../tarea';

interface PropiedadesLineaPendiente {
  tarea: Tarea;
  texto?: ReactNode;
  className?: string;
  children?: ReactNode;
}

export function LineaPendiente({ tarea, texto, className, children }: PropiedadesLineaPendiente) {
  const cogida = useCoger<HTMLDivElement>(tarea);

  return (
    <div {...cogida} className={cn('relative min-w-0 rounded-minimo', LEVANTADA, className)}>
      <NombreQueAbre
        tarea={tarea}
        texto={texto}
        className={cn(
          'after:rounded-minimo',
          texto === undefined ? 'text-base' : 'truncate text-sm',
        )}
      />
      {children}
    </div>
  );
}
