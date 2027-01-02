import { Popover } from '@base-ui/react/popover';
import { cn } from 'cn';
import { use, useState } from 'react';

import { redactarFechaEntera } from '../../../compartido/fechas/redactar-dia';
import { FLOTA } from '../../../compartido/interfaz/flota';
import { ContextoDeMover } from '../mover/ContextoDeMover';
import type { Tarea } from '../tarea';
import { TareaDelMes } from './TareaDelMes';

const PX_DE_SEPARACION = 8;

interface PropiedadesMasDelDia {
  dia: string;
  tareas: Tarea[];
}

export function MasDelDia({ dia, tareas }: PropiedadesMasDelDia) {
  const { estaArrastrando } = use(ContextoDeMover);
  const [estaAbierta, setEstaAbierta] = useState(false);
  const [seEscondio, setSeEscondio] = useState(false);
  if (estaAbierta && estaArrastrando && !seEscondio) setSeEscondio(true);
  if (seEscondio && !estaArrastrando) {
    setSeEscondio(false);
    setEstaAbierta(false);
  }

  return (
    <Popover.Root open={estaAbierta} onOpenChange={setEstaAbierta}>
      <Popover.Trigger
        tabIndex={-1}
        className="block w-full cursor-pointer rounded-minimo px-2 text-left text-detalle text-tinta-suave outline-principal hover:text-tinta focus-visible:outline-3"
        onClick={(evento) => evento.stopPropagation()}
        onKeyDown={(evento) => evento.stopPropagation()}
      >
        {tareas.length} más
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          side="right"
          align="start"
          sideOffset={PX_DE_SEPARACION}
          collisionPadding={PX_DE_SEPARACION}
          className={cn('z-50', estaArrastrando && 'pointer-events-none opacity-0')}
          onClick={(evento) => evento.stopPropagation()}
          onKeyDown={(evento) => evento.stopPropagation()}
        >
          <Popover.Popup
            data-slot="globo"
            className={cn(FLOTA, 'flex w-60 flex-col gap-2 p-4 outline-none')}
          >
            <Popover.Title className="text-base leading-6 font-bold">
              {redactarFechaEntera(dia)}
            </Popover.Title>
            <ul className="flex flex-col gap-1">
              {tareas.map((tarea) => (
                <TareaDelMes key={tarea.id} tarea={tarea} esGrande />
              ))}
            </ul>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
