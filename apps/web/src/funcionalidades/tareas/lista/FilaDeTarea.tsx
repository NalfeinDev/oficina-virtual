import { cn } from 'cn';
import { use } from 'react';

import { CuadroDeMarcar } from '../../../compartido/formularios/CuadroDeMarcar';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { leerEnVozAlta } from '../contar-tarea';
import { NombreQueAbre } from '../ficha/NombreQueAbre';
import { LEVANTADA, useCoger } from '../mover/useCoger';
import type { Tarea } from '../tarea';
import { CaraDelAgente } from './CaraDelAgente';
import { Hora } from './Hora';
import { PrimeraLinea } from './PrimeraLinea';

export function FilaDeTarea({ tarea }: { tarea: Tarea }) {
  const { departamento, celebrando, alMarcar } = use(ContextoDelPanel);
  const cogida = useCoger<HTMLLIElement>(tarea);
  const estaHecha = tarea.hechaEl !== undefined;

  return (
    <li
      {...cogida}
      className={cn(
        'group relative -mx-2 cursor-pointer flex min-h-toque items-center gap-2 rounded-pequenio p-2 hover:bg-campo-encima has-focus-visible:bg-campo-encima',
        LEVANTADA,
        celebrando === tarea.id && 'animate-irse',
      )}
    >
      <Hora tarea={tarea} />
      <span className="min-w-0 grow">
        <NombreQueAbre
          tarea={tarea}
          className={cn(
            'text-base after:rounded-pequenio lateral:truncate',
            estaHecha && 'text-tinta-suave',
          )}
        />
        <PrimeraLinea tarea={tarea} />
      </span>
      {departamento === 'coordinacion' && <CaraDelAgente tarea={tarea} tamanio="minimo" />}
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
