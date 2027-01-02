import { cn } from 'cn';
import { use } from 'react';

import { pedirColorSuave } from '../../../compartido/departamentos/colores';
import { MarcaDeChoque } from '../choques/MarcaDeChoque';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { nombrarTarea } from '../contar-tarea';
import { ContextoDeMover } from '../mover/ContextoDeMover';
import { LEVANTADA, useCoger } from '../mover/useCoger';
import type { Tarea } from '../tarea';

interface PropiedadesTareaDelMes {
  tarea: Tarea;
  esGrande?: boolean;
}

export function TareaDelMes({ tarea, esGrande = false }: PropiedadesTareaDelMes) {
  const { departamento } = use(ContextoDelPanel);
  const { alAbrirFicha } = use(ContextoDeMover);
  const cogida = useCoger<HTMLLIElement>(tarea);

  return (
    <li
      {...cogida}
      className={cn(
        LEVANTADA,
        'sobre-color rounded-minimo text-detalle',
        tarea.hechaEl && 'line-through',
      )}
      style={{ backgroundColor: pedirColorSuave(tarea.departamento) }}
    >
      <button
        type="button"
        tabIndex={esGrande ? 0 : -1}
        className={cn(
          'block w-full truncate rounded-minimo px-2 text-left outline-principal focus-visible:outline-3',
          tarea.hechaEl ? 'cursor-pointer' : 'cursor-grab',
          esGrande && 'min-h-8 text-base',
        )}
        onClick={(evento) => {
          evento.stopPropagation();
          alAbrirFicha(tarea, evento.currentTarget);
        }}
      >
        <MarcaDeChoque id={tarea.id} />
        {nombrarTarea(tarea, departamento)}
      </button>
    </li>
  );
}
