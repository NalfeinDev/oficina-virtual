import { cn } from 'cn';
import { Check } from 'lucide-react';
import { use } from 'react';

import { pedirColorSuave } from '../../../compartido/departamentos/colores';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { contarCadaCuanto, contarHastaCuando, contarLaHora, leerEnVozAlta } from '../contar-tarea';
import { estaEnMarcha } from '../datos/en-marcha';
import { CaraDelAgente } from '../lista/CaraDelAgente';
import { PrimeraNota } from '../lista/PrimeraNota';
import { NombreQueAbre } from '../ficha/NombreQueAbre';
import { BotonDeCuando } from '../mover/BotonDeCuando';
import { LEVANTADA, useCoger } from '../mover/useCoger';
import type { Tarea } from '../tarea';

export function LoSiguiente({ tarea }: { tarea: Tarea }) {
  const { departamento, hoy, hora, alMarcar } = use(ContextoDelPanel);
  const cogida = useCoger<HTMLDivElement>(tarea);
  const cuando = estaEnMarcha(tarea, { dia: hoy, hora })
    ? contarHastaCuando(tarea)
    : contarLaHora(tarea);
  const cadaCuanto = contarCadaCuanto(tarea, departamento);

  return (
    <div
      {...cogida}
      className={cn(
        'group relative sobre-color flex items-center gap-4 rounded-base p-4 transition-[translate,opacity] duration-300 motion-reduce:transition-none starting:translate-y-4 starting:opacity-0',
        LEVANTADA,
      )}
      style={{ backgroundColor: pedirColorSuave(tarea.departamento) }}
    >
      <CaraDelAgente tarea={tarea} tamanio="destacado" />
      <div className="min-w-0 grow">
        <NombreQueAbre tarea={tarea} className="text-lg font-extrabold after:rounded-base" />
        <p className="text-base leading-6">
          <BotonDeCuando tarea={tarea} className="-ml-1 px-1">
            {cuando}
          </BotonDeCuando>
          {cadaCuanto && `· ${cadaCuanto}`}
        </p>
        <PrimeraNota tarea={tarea} />
      </div>
      <button
        type="button"
        aria-pressed={tarea.hechaEl !== undefined}
        aria-label={`Hecha: ${leerEnVozAlta(tarea, departamento)}`}
        className="relative z-10 grid size-toque shrink-0 cursor-pointer place-items-center rounded-full bg-superficie text-principal outline-principal transition-colors hover:bg-principal-suave focus-visible:outline-3 focus-visible:outline-offset-2 aria-pressed:bg-confirmado aria-pressed:text-superficie motion-reduce:transition-none"
        onClick={() => alMarcar(tarea)}
      >
        <Check aria-hidden className="size-5" />
      </button>
    </div>
  );
}
