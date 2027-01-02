import { cn } from 'cn';
import { use } from 'react';

import { pedirColorSuave } from '../../../compartido/departamentos/colores';
import { MarcaDeChoque } from '../choques/MarcaDeChoque';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { nombrarTarea } from '../contar-tarea';
import { ContextoDeMover } from '../mover/ContextoDeMover';
import { LEVANTADA, useCoger } from '../mover/useCoger';
import type { Tarea } from '../tarea';

export function TareaDelMes({ tarea }: { tarea: Tarea }) {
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
        tabIndex={-1}
        className="block w-full cursor-pointer truncate px-2 text-left"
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
