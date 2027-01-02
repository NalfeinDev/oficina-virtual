import { type ReactNode, useRef, useState } from 'react';

import { Dialog, DialogContent } from '../../../compartido/interfaz/dialog';
import type { Alcance } from '../datos/mover';
import type { Tarea } from '../tarea';
import { useCambiosDeTareas, useTareas } from '../tareas.consultas';
import { AvisoDeMover } from './AvisoDeMover';
import { CambiarDia } from './CambiarDia';
import { ContextoDeMover } from './ContextoDeMover';
import { type Destino, SoloEstaOTodas } from './SoloEstaOTodas';
import { useMotor } from './useMotor';

interface Movida extends Destino {
  antes: Tarea[];
  despues: Tarea[];
}

export function ParaMover({ hoy, children }: { hoy: string; children: ReactNode }) {
  const motor = useMotor();
  const tareas = useTareas();
  const { mover, restaurar } = useCambiosDeTareas();
  const [cambiando, setCambiando] = useState<Tarea>();
  const [preguntando, setPreguntando] = useState<Destino>();
  const [movida, setMovida] = useState<Movida>();
  const cogida = useRef<Tarea>(undefined);
  const origen = useRef<Element>(null);
  const zona = useRef<HTMLDivElement>(null);

  const hayVentana = cambiando !== undefined || preguntando !== undefined;
  const cerrar = () => {
    setCambiando(undefined);
    setPreguntando(undefined);
  };
  const moverla = (destino: Destino, alcance: Alcance) => {
    setPreguntando(undefined);
    setMovida({ ...destino, ...mover({ ...destino, alcance, hoy }) });
  };
  const pedirQueSeMueva = (destino: Destino) => {
    setCambiando(undefined);
    if (destino.tarea.dia === destino.dia) return;
    if (destino.tarea.repeticion) setPreguntando(destino);
    else moverla(destino, 'soloEsta');
  };
  const devolverElFoco = () =>
    origen.current instanceof HTMLElement && origen.current.isConnected
      ? origen.current
      : zona.current;

  return (
    <ContextoDeMover
      value={{
        motor,
        alCoger: (tarea) => {
          cogida.current = tarea;
          origen.current = null;
        },
        puedeCaerEn: (dia) => dia >= hoy && cogida.current?.dia !== dia,
        alSoltarEn: (dia) => {
          if (cogida.current) pedirQueSeMueva({ tarea: cogida.current, dia });
        },
        alCambiarDia: (tarea) => {
          origen.current = document.activeElement;
          setCambiando(tarea);
        },
      }}
    >
      <div ref={zona} tabIndex={-1} className="outline-none">
        {children}
      </div>
      <Dialog open={hayVentana} onOpenChange={cerrar}>
        <DialogContent finalFocus={devolverElFoco}>
          {cambiando && <CambiarDia tarea={cambiando} hoy={hoy} alElegir={pedirQueSeMueva} />}
          {preguntando && <SoloEstaOTodas destino={preguntando} alElegir={moverla} />}
        </DialogContent>
      </Dialog>
      <AvisoDeMover
        movida={movida?.despues === tareas ? movida : undefined}
        hoy={hoy}
        alDeshacer={() => {
          if (movida) restaurar(movida.antes);
          zona.current?.focus({ preventScroll: true });
        }}
        alAcabar={() => setMovida(undefined)}
      />
    </ContextoDeMover>
  );
}
