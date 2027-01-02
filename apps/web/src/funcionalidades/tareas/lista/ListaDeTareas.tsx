import type { Tarea } from '../tarea';
import { FilaDeTarea } from './FilaDeTarea';

interface PropiedadesListaDeTareas {
  tareas: Tarea[];
  conHora?: boolean;
}

export function ListaDeTareas({ tareas, conHora = true }: PropiedadesListaDeTareas) {
  return (
    <ul>
      {tareas.map((tarea) => (
        <FilaDeTarea key={tarea.id} tarea={tarea} conHora={conHora} />
      ))}
    </ul>
  );
}
