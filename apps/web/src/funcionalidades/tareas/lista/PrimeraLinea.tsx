import { pedirLaPrimeraLinea } from '../contar-tarea';
import type { Tarea } from '../tarea';

export function PrimeraLinea({ tarea }: { tarea: Tarea }) {
  const nota = pedirLaPrimeraLinea(tarea);

  return nota && <span className="block truncate text-sm leading-5 text-tinta-suave">{nota}</span>;
}
