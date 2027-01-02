import { use } from 'react';

import { redactarDeCuando } from '../../../compartido/fechas/redactar-dia';
import { Button } from '../../../compartido/interfaz/button';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { NombreQueAbre } from '../ficha/NombreQueAbre';
import type { Tarea } from '../tarea';

interface PropiedadesOtrasPendientes {
  tareas: Tarea[];
  alPasarTodas: () => void;
}

export function OtrasPendientes({ tareas, alPasarTodas }: PropiedadesOtrasPendientes) {
  const { hoy } = use(ContextoDelPanel);

  return (
    <div className="flex flex-col items-start gap-2">
      <ul className="w-full">
        {tareas.map((tarea) => (
          <li key={tarea.id} data-tarea={tarea.id} className="relative py-2">
            <NombreQueAbre tarea={tarea} className="text-base after:rounded-pequenio" />
            <span className="text-sm leading-5 text-tinta-suave">
              {redactarDeCuando(tarea.dia ?? hoy, hoy)}
            </span>
          </li>
        ))}
      </ul>
      <Button variant="ligero" size="enLista" className="-ml-2" onClick={alPasarTodas}>
        Pasar todas a hoy
      </Button>
    </div>
  );
}
