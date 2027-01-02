import { cn } from 'cn';
import { CalendarDays } from 'lucide-react';
import { use } from 'react';

import { Button } from '../../../compartido/interfaz/button';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { nombrarTarea } from '../contar-tarea';
import type { Tarea } from '../tarea';
import { ContextoDeMover } from './ContextoDeMover';

interface PropiedadesBotonDeCambiarDia {
  tarea: Tarea;
  className?: string;
}

export function BotonDeCambiarDia({ tarea, className }: PropiedadesBotonDeCambiarDia) {
  const { departamento } = use(ContextoDelPanel);
  const { alCambiarDia } = use(ContextoDeMover);

  return (
    <Button
      variant="ligero"
      aria-label={`Cambiar día: ${nombrarTarea(tarea, departamento)}`}
      title="Cambiar día"
      className={cn('size-8 min-h-8 rounded-minimo px-0', className)}
      onClick={({ currentTarget }) => alCambiarDia(tarea, currentTarget)}
    >
      <CalendarDays aria-hidden className="size-5" />
    </Button>
  );
}
