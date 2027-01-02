import type { Tarea } from '../tarea';
import { FilaDeTarea } from './FilaDeTarea';

export function ListaDeTareas({ tareas }: { tareas: Tarea[] }) {
  const conHoras = tareas.some(({ hora }) => hora);

  return (
    <ul>
      {tareas.map((tarea) => (
        <FilaDeTarea key={tarea.id} tarea={tarea} conHoras={conHoras} />
      ))}
    </ul>
  );
}
