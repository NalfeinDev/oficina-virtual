import { cn } from 'cn';
import { Check } from 'lucide-react';
import { use } from 'react';

import { pedirColorSuave } from '../../../compartido/departamentos/colores';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { detallarTarea, leerEnVozAlta, nombrarTarea } from '../contar-tarea';
import { CaraDelAgente } from '../lista/CaraDelAgente';
import { BotonDeCambiarDia } from '../mover/BotonDeCambiarDia';
import { LEVANTADA, useCoger } from '../mover/useCoger';
import type { Tarea } from '../tarea';

export function LoSiguiente({ tarea }: { tarea: Tarea }) {
  const { departamento, alMarcar } = use(ContextoDelPanel);
  const cogida = useCoger<HTMLDivElement>(tarea);
  const detalle = detallarTarea(tarea, departamento);

  return (
    <div
      {...cogida}
      className={cn(
        'sobre-color flex items-center gap-2 rounded-base p-4 transition-[translate,opacity] duration-300 motion-reduce:transition-none starting:translate-y-4 starting:opacity-0',
        LEVANTADA,
      )}
      style={{ backgroundColor: pedirColorSuave(tarea.departamento) }}
    >
      <CaraDelAgente tarea={tarea} tamanio="destacado" />
      <div className="min-w-0 grow">
        <p className="text-lg leading-6 font-extrabold wrap-anywhere">
          {nombrarTarea(tarea, departamento)}
        </p>
        {detalle && <p className="text-base leading-6">{detalle}</p>}
      </div>
      <BotonDeCambiarDia tarea={tarea} className="-mx-2 hover:bg-superficie" />
      <button
        type="button"
        aria-pressed={tarea.hechaEl !== undefined}
        aria-label={`Hecha: ${leerEnVozAlta(tarea, departamento)}`}
        className="grid size-toque shrink-0 cursor-pointer place-items-center rounded-full bg-superficie text-principal outline-principal transition-colors hover:bg-principal-suave focus-visible:outline-3 focus-visible:outline-offset-2 aria-pressed:bg-confirmado aria-pressed:text-superficie motion-reduce:transition-none"
        onClick={() => alMarcar(tarea)}
      >
        <Check aria-hidden className="size-5" />
      </button>
    </div>
  );
}
