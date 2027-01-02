import { ChevronDown } from 'lucide-react';

import { Desplegado } from '../../../compartido/movimiento/Desplegado';
import { ListaDeTareas } from '../lista/ListaDeTareas';
import { escribirCosas } from '../saludo/resumen';
import type { Tarea } from '../tarea';

interface PropiedadesLoHecho {
  tareas: Tarea[];
  cuantas: number;
  total: number;
  esDeHoy: boolean;
  estaAbierto: boolean;
  esColumna: boolean;
  alAlternar: () => void;
}

export function LoHecho({
  tareas,
  cuantas,
  total,
  esDeHoy,
  estaAbierto,
  esColumna,
  alAlternar,
}: PropiedadesLoHecho) {
  const cuenta = esDeHoy ? `Llevas ${cuantas} de ${total}` : `Hiciste ${escribirCosas(cuantas)}`;

  return (
    <section aria-label="Lo que llevas hecho" className="flex flex-col gap-2">
      <output className="sr-only">{cuenta}</output>
      <button
        type="button"
        aria-expanded={estaAbierto}
        className="group -mx-2 flex min-h-toque cursor-pointer flex-col justify-center gap-2 rounded-pequenio p-2 text-left text-base leading-6 outline-principal hover:bg-campo-encima focus-visible:outline-3 focus-visible:-outline-offset-3"
        onClick={alAlternar}
      >
        <span className="flex w-full items-center justify-between">
          <span>{cuenta}</span>
          <ChevronDown
            aria-hidden
            className="size-5 text-principal transition-transform group-aria-expanded:rotate-180 motion-reduce:transition-none"
          />
        </span>
        {esDeHoy && (
          <span aria-hidden className="h-2 w-full overflow-hidden rounded-full bg-apagado">
            <span
              className="block h-full rounded-full bg-confirmado transition-[width] duration-300 motion-reduce:transition-none"
              style={{ width: `${(cuantas / total) * 100}%` }}
            />
          </span>
        )}
      </button>
      {estaAbierto && !esColumna && (
        <Desplegado>
          <ListaDeTareas tareas={tareas} />
        </Desplegado>
      )}
    </section>
  );
}
