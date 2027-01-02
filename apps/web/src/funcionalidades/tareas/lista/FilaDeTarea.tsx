import { cn } from 'cn';
import { use } from 'react';

import { CuadroDeMarcar } from '../../../compartido/formularios/CuadroDeMarcar';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { leerEnVozAlta } from '../contar-tarea';
import { NombreQueAbre } from '../ficha/NombreQueAbre';
import { LEVANTADA, useCoger } from '../mover/useCoger';
import type { Tarea } from '../tarea';
import { CaraDelAgente } from './CaraDelAgente';
import { CaraOCambiarDia } from './CaraOCambiarDia';
import { Hora } from './Hora';
import { PrimeraNota } from './PrimeraNota';

interface PropiedadesFilaDeTarea {
  tarea: Tarea;
  conHora: boolean;
}

export function FilaDeTarea({ tarea, conHora }: PropiedadesFilaDeTarea) {
  const { departamento, alMarcar } = use(ContextoDelPanel);
  const cogida = useCoger<HTMLLIElement>(tarea);
  const estaHecha = tarea.hechaEl !== undefined;

  return (
    <li
      {...cogida}
      className={cn(
        'group relative -mx-2 cursor-pointer flex min-h-toque items-center gap-2 rounded-pequenio p-2 hover:bg-campo-encima has-focus-visible:bg-campo-encima',
        LEVANTADA,
      )}
    >
      {conHora && <Hora tarea={tarea} />}
      <span className="min-w-0 grow">
        <NombreQueAbre
          tarea={tarea}
          className={cn('text-base after:rounded-pequenio', estaHecha && 'text-tinta-suave')}
        />
        <PrimeraNota tarea={tarea} />
      </span>
      <CaraOCambiarDia tarea={tarea}>
        {departamento === 'coordinacion' && <CaraDelAgente tarea={tarea} tamanio="minimo" />}
      </CaraOCambiarDia>
      <span className="relative z-10">
        <CuadroDeMarcar
          esRedondo
          aria-label={leerEnVozAlta(tarea, departamento)}
          checked={estaHecha}
          onChange={() => alMarcar(tarea)}
        />
      </span>
    </li>
  );
}
