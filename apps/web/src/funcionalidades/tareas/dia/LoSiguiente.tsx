import { cn } from 'cn';
import { use } from 'react';

import { pintarTarjetaDe } from '../../../compartido/departamentos/colores';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { contarCadaCuanto, contarHastaCuando, contarLaHora } from '../contar-tarea';
import { estaEnMarcha } from '../datos/en-marcha';
import { CaraDelAgente } from '../lista/CaraDelAgente';
import { NombreQueAbre } from '../ficha/NombreQueAbre';
import { BotonDeCuando } from '../mover/BotonDeCuando';
import { LEVANTADA, useCoger } from '../mover/useCoger';
import { BotonDeHecha } from './BotonDeHecha';
import type { Tarea } from '../tarea';

export function LoSiguiente({ tarea }: { tarea: Tarea }) {
  const { departamento, hoy, hora, celebrando } = use(ContextoDelPanel);
  const cogida = useCoger<HTMLElement>(tarea);
  const cuando = estaEnMarcha(tarea, { dia: hoy, hora })
    ? contarHastaCuando(tarea)
    : contarLaHora(tarea);
  const cadaCuanto = contarCadaCuanto(tarea, departamento);

  const titulo = tarea.dia === hoy ? 'Lo siguiente' : 'Lo primero';

  return (
    <section
      aria-label={titulo}
      {...cogida}
      className={cn(
        'group relative sobre-color flex items-center gap-4 rounded-base p-4 lateral:shrink-0 lateral:justo:py-2 transition-[translate,opacity] duration-300 motion-reduce:transition-none starting:translate-y-4 starting:opacity-0',
        LEVANTADA,
        celebrando === tarea.id && 'animate-irse',
      )}
      style={pintarTarjetaDe(tarea.departamento)}
    >
      <CaraDelAgente tarea={tarea} tamanio="destacado" />
      <div className="min-w-0 grow">
        <NombreQueAbre
          tarea={tarea}
          className="truncate text-lg font-extrabold after:rounded-base"
        />
        <p className="text-base leading-6">
          <BotonDeCuando tarea={tarea} className="-ml-1 px-1">
            {cuando}
          </BotonDeCuando>
          {cadaCuanto && `· ${cadaCuanto}`}
        </p>
      </div>
      <BotonDeHecha tarea={tarea} />
    </section>
  );
}
