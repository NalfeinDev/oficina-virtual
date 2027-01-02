import { pedirColor } from '../../../compartido/departamentos/colores';
import type { Tarea } from '../tarea';

const PUNTOS_COMO_MUCHO = 3;

export function Puntos({ tareas }: { tareas: Tarea[] }) {
  const departamentos = [...new Set(tareas.map(({ departamento }) => departamento))];

  return (
    <span className="flex h-2 gap-1">
      {departamentos.slice(0, PUNTOS_COMO_MUCHO).map((id) => (
        <span
          key={id}
          className="size-2 rounded-full group-aria-pressed:ring-1 group-aria-pressed:ring-superficie"
          style={{ backgroundColor: pedirColor(id) }}
        />
      ))}
    </span>
  );
}
