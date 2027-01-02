import { Clock, Repeat, TextAlignStart } from 'lucide-react';
import { use } from 'react';

import { Button } from '../../../compartido/interfaz/button';
import { ContextoDeMover } from '../mover/ContextoDeMover';
import type { Tarea } from '../tarea';

interface PropiedadesLoQueLeFalta {
  tarea: Tarea;
  faltaLaDescripcion: boolean;
  alDescribir: () => void;
}

export function LoQueLeFalta({ tarea, faltaLaDescripcion, alDescribir }: PropiedadesLoQueLeFalta) {
  const { alElegirDato } = use(ContextoDeMover);
  const faltan = [
    faltaLaDescripcion && {
      nombre: 'Añadir descripción',
      Icono: TextAlignStart,
      hacer: alDescribir,
    },
    !tarea.hora && {
      nombre: 'Añadir hora',
      Icono: Clock,
      hacer: (origen: Element) => alElegirDato('hora', tarea, origen),
    },
    !tarea.repeticion &&
      !tarea.hechaEl && {
        nombre: 'Repetir',
        Icono: Repeat,
        hacer: (origen: Element) => alElegirDato('repetir', tarea, origen),
      },
  ].filter((uno) => uno !== false);

  return (
    <div className="-mx-2 flex flex-wrap empty:hidden">
      {faltan.map(({ nombre, Icono, hacer }) => (
        <Button
          key={nombre}
          variant="ligero"
          size="enLista"
          onClick={({ currentTarget }) => hacer(currentTarget)}
        >
          <Icono aria-hidden className="size-4" />
          {nombre}
        </Button>
      ))}
    </div>
  );
}
