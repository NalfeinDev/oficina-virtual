import { cn } from 'cn';
import { use } from 'react';

import { CuadroDeMarcar } from '../../../compartido/formularios/CuadroDeMarcar';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { leerEnVozAlta, nombrarTarea } from '../contar-tarea';
import { BotonDeCambiarDia } from '../mover/BotonDeCambiarDia';
import { LEVANTADA, useCoger } from '../mover/useCoger';
import type { Tarea } from '../tarea';
import { CaraDelAgente } from './CaraDelAgente';

interface PropiedadesFilaDeTarea {
  tarea: Tarea;
  conHoras: boolean;
}

export function FilaDeTarea({ tarea, conHoras }: PropiedadesFilaDeTarea) {
  const { departamento, alMarcar } = use(ContextoDelPanel);
  const cogida = useCoger<HTMLLIElement>(tarea);
  const estaHecha = tarea.hechaEl !== undefined;

  return (
    <li
      {...cogida}
      className={cn('-mx-2 flex items-center rounded-pequenio hover:bg-campo', LEVANTADA)}
    >
      <label className="flex min-h-toque min-w-0 grow cursor-pointer items-center gap-2 p-2">
        {conHoras && (
          <span className="w-12 shrink-0 text-sm text-tinta-suave tabular-nums">{tarea.hora}</span>
        )}
        <span
          className={cn(
            'min-w-0 grow text-base leading-6 wrap-anywhere',
            estaHecha && 'text-tinta-suave',
          )}
        >
          {nombrarTarea(tarea, departamento)}
        </span>
        {departamento === 'coordinacion' && <CaraDelAgente tarea={tarea} tamanio="minimo" />}
        <CuadroDeMarcar
          esRedondo
          aria-label={leerEnVozAlta(tarea, departamento)}
          checked={estaHecha}
          onChange={() => alMarcar(tarea)}
        />
      </label>
      {!estaHecha && <BotonDeCambiarDia tarea={tarea} />}
    </li>
  );
}
