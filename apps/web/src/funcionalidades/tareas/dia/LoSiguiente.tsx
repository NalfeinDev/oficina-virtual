import { cn } from 'cn';
import { use } from 'react';

import { pedirColorSuave } from '../../../compartido/departamentos/colores';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { contarCadaCuanto, contarHastaCuando, contarLaHora } from '../contar-tarea';
import { estaEnMarcha } from '../datos/en-marcha';
import { CaraDelAgente } from '../lista/CaraDelAgente';
import { PrimeraLinea } from '../lista/PrimeraLinea';
import { NombreQueAbre } from '../ficha/NombreQueAbre';
import { BotonDeCuando } from '../mover/BotonDeCuando';
import { LEVANTADA, useCoger } from '../mover/useCoger';
import { BotonDeHecha } from './BotonDeHecha';
import type { Tarea } from '../tarea';

export function LoSiguiente({ tarea }: { tarea: Tarea }) {
  const { departamento, hoy, hora } = use(ContextoDelPanel);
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
        <PrimeraLinea tarea={tarea} />
      </div>
      <BotonDeHecha tarea={tarea} />
    </div>
  );
}
