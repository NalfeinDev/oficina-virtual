import { cn } from 'cn';
import { use } from 'react';

import { MarcaDeChoque } from '../choques/MarcaDeChoque';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { nombrarTarea } from '../contar-tarea';
import { ContextoDeMover } from '../mover/ContextoDeMover';
import type { Tarea } from '../tarea';

interface PropiedadesNombreQueAbre {
  tarea: Tarea;
  className?: string;
}

export function NombreQueAbre({ tarea, className }: PropiedadesNombreQueAbre) {
  const { departamento } = use(ContextoDelPanel);
  const { alAbrirFicha } = use(ContextoDeMover);

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      className={cn(
        'block w-full cursor-pointer text-left leading-6 wrap-anywhere outline-none after:absolute after:inset-0 after:outline-principal focus-visible:after:outline-3',
        className,
      )}
      onClick={({ currentTarget }) => alAbrirFicha(tarea, currentTarget)}
    >
      <MarcaDeChoque id={tarea.id} />
      {nombrarTarea(tarea, departamento)}
    </button>
  );
}
