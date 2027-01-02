import { type ComponentProps, use } from 'react';

import { Retrato } from '../../../compartido/ilustraciones/Retrato';
import { ContextoDelPanel } from '../ContextoDelPanel';
import type { Tarea } from '../tarea';

interface PropiedadesCaraDelAgente {
  tarea: Tarea;
  tamanio: ComponentProps<typeof Retrato>['tamanio'];
}

export function CaraDelAgente({ tarea, tamanio }: PropiedadesCaraDelAgente) {
  const { celebrando } = use(ContextoDelPanel);

  return (
    <span
      data-celebra={celebrando === tarea.id || undefined}
      className="shrink-0 data-celebra:animate-celebrar motion-reduce:data-celebra:animate-none"
    >
      <Retrato de={tarea.departamento} tamanio={tamanio} />
    </span>
  );
}
