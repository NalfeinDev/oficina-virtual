import type { Tarea } from '../tarea';
import { FilaDeTarea } from './FilaDeTarea';

export function ListaDeTareas({ tareas }: { tareas: Tarea[] }) {
  return (
    <ul>
      {tareas.map((tarea) => (
        <FilaDeTarea key={tarea.id} tarea={tarea} />
      ))}
    </ul>
  );
}
