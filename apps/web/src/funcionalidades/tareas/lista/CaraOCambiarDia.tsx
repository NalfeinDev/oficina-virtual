import type { ReactNode } from 'react';

import { BotonDeCambiarDia } from '../mover/BotonDeCambiarDia';
import type { Tarea } from '../tarea';

interface PropiedadesCaraOCambiarDia {
  tarea: Tarea;
  children?: ReactNode;
}

export function CaraOCambiarDia({ tarea, children }: PropiedadesCaraOCambiarDia) {
  if (tarea.hechaEl) return children;

  return (
    <span className="relative z-10 grid min-w-8 shrink-0 place-items-center empty:hidden tactil:min-w-0">
      <span className="group-hover:opacity-0 group-has-focus-visible:opacity-0 tactil:group-has-focus-visible:opacity-100">
        {children}
      </span>
      <BotonDeCambiarDia
        tarea={tarea}
        className="absolute opacity-0 group-hover:opacity-100 group-has-focus-visible:opacity-100 tactil:hidden"
      />
    </span>
  );
}
