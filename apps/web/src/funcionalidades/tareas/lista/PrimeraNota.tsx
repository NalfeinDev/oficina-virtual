import { pedirLaPrimeraNota } from '../contar-tarea';
import type { Tarea } from '../tarea';

export function PrimeraNota({ tarea }: { tarea: Tarea }) {
  const nota = pedirLaPrimeraNota(tarea);

  return nota && <span className="block truncate text-sm leading-5 text-tinta-suave">{nota}</span>;
}
