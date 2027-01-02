import { cn } from 'cn';

import { pedirColorSuave } from '../../../compartido/departamentos/colores';
import { nombrarTarea } from '../contar-tarea';
import { LEVANTADA, useCoger } from '../mover/useCoger';
import type { Tarea } from '../tarea';

export function TareaDelMes({ tarea }: { tarea: Tarea }) {
  const cogida = useCoger<HTMLLIElement>(tarea);

  return (
    <li
      {...cogida}
      className={cn(
        LEVANTADA,
        'sobre-color truncate rounded-minimo px-2 text-detalle',
        tarea.hechaEl && 'line-through',
      )}
      style={{ backgroundColor: pedirColorSuave(tarea.departamento) }}
    >
      {nombrarTarea(tarea, 'coordinacion')}
    </li>
  );
}
