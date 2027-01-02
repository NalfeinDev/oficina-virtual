import { cn } from 'cn';
import { type ReactNode, use } from 'react';

import { ContextoDelPanel } from '../ContextoDelPanel';
import { nombrarTarea } from '../contar-tarea';
import type { Tarea } from '../tarea';
import { ContextoDeMover } from './ContextoDeMover';

interface PropiedadesBotonDeCuando {
  tarea: Tarea;
  className?: string;
  children: ReactNode;
}

export function BotonDeCuando({ tarea, className, children }: PropiedadesBotonDeCuando) {
  const { departamento } = use(ContextoDelPanel);
  const { alElegirDato } = use(ContextoDeMover);
  if (tarea.hechaEl) return <span className={className}>{children}</span>;

  return (
    <button
      type="button"
      aria-label={`Cambiar día y hora: ${nombrarTarea(tarea, departamento)}`}
      title="Cambiar día y hora"
      className={cn(
        'relative z-10 cursor-pointer rounded-minimo text-left outline-principal transition-colors group-hover:bg-principal-suave after:absolute after:-inset-2 focus-visible:bg-principal-suave focus-visible:outline-3 motion-reduce:transition-none',
        className,
      )}
      onClick={({ currentTarget }) => alElegirDato('cuando', tarea, currentTarget)}
    >
      {children}
    </button>
  );
}
