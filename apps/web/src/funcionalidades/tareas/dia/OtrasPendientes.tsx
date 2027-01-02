import { use } from 'react';

import { redactarDeCuando } from '../../../compartido/fechas/redactar-dia';
import { Button } from '../../../compartido/interfaz/button';
import { ContextoDelPanel } from '../ContextoDelPanel';
import type { TareaConDia } from '../datos/repartir';
import { NombreQueAbre } from '../ficha/NombreQueAbre';
import { ContextoDeMover } from '../mover/ContextoDeMover';

export function OtrasPendientes({ tareas }: { tareas: TareaConDia[] }) {
  const { hoy } = use(ContextoDelPanel);
  const { alPasarAHoy } = use(ContextoDeMover);

  return (
    <div className="flex flex-col items-start gap-2">
      <ul className="w-full">
        {tareas
          .slice(0, -1)
          .toReversed()
          .map((tarea) => (
            <li key={tarea.id} data-tarea={tarea.id} className="relative py-2">
              <NombreQueAbre tarea={tarea} className="text-base after:rounded-pequenio" />
              <span className="text-sm leading-5 text-tinta-suave">
                {redactarDeCuando(tarea.dia, hoy)}
              </span>
            </li>
          ))}
      </ul>
      <Button variant="ligero" size="enLista" className="-ml-2" onClick={() => alPasarAHoy(tareas)}>
        Pasar todas a hoy
      </Button>
    </div>
  );
}
