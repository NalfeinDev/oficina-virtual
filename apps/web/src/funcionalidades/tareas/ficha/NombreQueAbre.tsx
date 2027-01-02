import { cn } from 'cn';
import { type ReactNode, use } from 'react';

import { MarcaDeChoque } from '../choques/MarcaDeChoque';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { nombrarTarea } from '../contar-tarea';
import { ContextoDeMover } from '../mover/ContextoDeMover';
import type { Tarea } from '../tarea';

interface PropiedadesNombreQueAbre {
  tarea: Tarea;
  className?: string;
  texto?: ReactNode;
}

export function NombreQueAbre({ tarea, className, texto }: PropiedadesNombreQueAbre) {
  const { departamento } = use(ContextoDelPanel);
  const { alAbrirFicha } = use(ContextoDeMover);

  return (
    <button
      type="button"
      className={cn(
        'block w-full text-left leading-6 wrap-anywhere outline-none after:absolute after:inset-0 after:outline-principal focus-visible:after:outline-3',
        tarea.hechaEl ? 'cursor-pointer' : 'cursor-grab',
        className,
      )}
      onClick={({ currentTarget }) => alAbrirFicha(tarea, currentTarget)}
    >
      <MarcaDeChoque id={tarea.id} />
      {texto ?? nombrarTarea(tarea, departamento)}
    </button>
  );
}
