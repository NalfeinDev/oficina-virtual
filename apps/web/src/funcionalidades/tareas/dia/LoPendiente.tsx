import { ChevronDown } from 'lucide-react';
import { use, useState } from 'react';

import { pedirColorSuave } from '../../../compartido/departamentos/colores';
import { redactarDeCuando } from '../../../compartido/fechas/redactar-dia';
import { Button } from '../../../compartido/interfaz/button';
import { Desplegado } from '../../../compartido/movimiento/Desplegado';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { NombreQueAbre } from '../ficha/NombreQueAbre';
import { ContextoDeMover } from '../mover/ContextoDeMover';
import type { Tarea } from '../tarea';
import { OtrasPendientes } from './OtrasPendientes';

export function LoPendiente({ tareas }: { tareas: Tarea[] }) {
  const { hoy } = use(ContextoDelPanel);
  const { alPasarAHoy, alCambiarDia, alDarPorHecha } = use(ContextoDeMover);
  const [estaAbierto, setEstaAbierto] = useState(false);
  const [reciente, ...otras] = tareas.toReversed();
  if (!reciente) return null;

  return (
    <section
      aria-label="Pendiente de otros días"
      className="sobre-color flex flex-col gap-4 rounded-base p-4"
      style={{ backgroundColor: pedirColorSuave(reciente.departamento) }}
    >
      {otras.length > 0 && (
        <button
          type="button"
          aria-expanded={estaAbierto}
          className="group -m-2 flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-pequenio p-2 text-left text-base leading-6 font-bold outline-principal focus-visible:outline-3"
          onClick={() => setEstaAbierto(!estaAbierto)}
        >
          Tienes {tareas.length} cosas pendientes de otros días
          <ChevronDown
            aria-hidden
            className="size-5 shrink-0 text-principal transition-transform group-aria-expanded:rotate-180 motion-reduce:transition-none"
          />
        </button>
      )}
      <div data-tarea={reciente.id} className="relative">
        <p className="text-sm leading-5 text-tinta-suave">
          Pendiente {redactarDeCuando(reciente.dia ?? hoy, hoy)}
        </p>
        <NombreQueAbre tarea={reciente} className="text-base font-bold after:rounded-pequenio" />
      </div>
      <div className="flex items-center">
        <Button
          variant="compacto"
          size="opcion"
          className="mr-auto"
          onClick={() => alPasarAHoy([reciente])}
        >
          Pasar a hoy
        </Button>
        <Button
          variant="ligero"
          size="enLista"
          onClick={({ currentTarget }) => alCambiarDia(reciente, currentTarget)}
        >
          Otro día
        </Button>
        <Button variant="ligero" size="enLista" onClick={() => alDarPorHecha(reciente)}>
          Ya la hice
        </Button>
      </div>
      {estaAbierto && otras.length > 0 && (
        <Desplegado>
          <OtrasPendientes tareas={otras} alPasarTodas={() => alPasarAHoy(tareas)} />
        </Desplegado>
      )}
    </section>
  );
}
