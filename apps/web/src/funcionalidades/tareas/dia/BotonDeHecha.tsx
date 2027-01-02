import { Check } from 'lucide-react';
import { use } from 'react';

import { ContextoDelPanel } from '../ContextoDelPanel';
import { leerEnVozAlta } from '../contar-tarea';
import type { Tarea } from '../tarea';

export function BotonDeHecha({ tarea }: { tarea: Tarea }) {
  const { departamento, alMarcar } = use(ContextoDelPanel);

  return (
    <button
      type="button"
      aria-pressed={tarea.hechaEl !== undefined}
      aria-label={`Hecha: ${leerEnVozAlta(tarea, departamento)}`}
      title={tarea.hechaEl ? 'Volver a pendiente' : 'Hecha'}
      className="relative z-10 grid size-toque shrink-0 cursor-pointer place-items-center rounded-full bg-superficie text-principal outline-principal transition-colors hover:bg-principal-suave focus-visible:outline-3 focus-visible:outline-offset-2 aria-pressed:bg-confirmado aria-pressed:text-superficie motion-reduce:transition-none"
      onClick={() => alMarcar(tarea)}
    >
      <Check aria-hidden className="size-5" />
    </button>
  );
}
