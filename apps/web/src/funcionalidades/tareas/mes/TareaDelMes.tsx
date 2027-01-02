import { cn } from 'cn';

import { pedirColorSuave } from '../../../compartido/departamentos/colores';
import { nombrarTarea } from '../contar-tarea';
import type { Tarea } from '../tarea';

export function TareaDelMes({ tarea }: { tarea: Tarea }) {
  return (
    <li
      className={cn(
        'sobre-color truncate rounded-minimo px-2 text-detalle',
        tarea.hechaEl && 'line-through',
      )}
      style={{ backgroundColor: pedirColorSuave(tarea.departamento) }}
    >
      {nombrarTarea(tarea, 'coordinacion')}
    </li>
  );
}
