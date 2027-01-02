import { type ReactNode, use, useRef, useState } from 'react';

import { Dialog, DialogContent } from '../../../compartido/interfaz/dialog';
import { Globo } from '../../../compartido/interfaz/globo';
import { redactarAlDia } from '../../../compartido/fechas/redactar-dia';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { nombrarTarea } from '../contar-tarea';
import type { Alcance } from '../datos/mover';
import { buscarTarea } from '../datos/repetidas';
import { FichaDeTarea } from '../ficha/FichaDeTarea';
import type { Tarea } from '../tarea';
import { useCambiosDeTareas, useTareas } from '../tareas.consultas';
import { AvisoDeMover } from './AvisoDeMover';
import { CambiarDia } from './CambiarDia';
import { ContextoDeMover } from './ContextoDeMover';
import { SoloEstaOTodas } from './SoloEstaOTodas';
import { useMotor } from './useMotor';

interface Cambio {
  aviso: string;
  antes: Tarea[];
  despues: Tarea[];
}

interface Pregunta {
  tarea: Tarea;
  hacer: (alcance: Alcance) => void;
}

export function ParaMover({ hoy, children }: { hoy: string; children: ReactNode }) {
  const { departamento } = use(ContextoDelPanel);
  const motor = useMotor();
  const tareas = useTareas();
  const { mover, borrar, restaurar } = useCambiosDeTareas();
  const [ficha, setFicha] = useState<{ id: string; origen: Element }>();
  const [cambiando, setCambiando] = useState<Tarea>();
  const [preguntando, setPreguntando] = useState<Pregunta>();
  const [hecho, setHecho] = useState<Cambio>();
  const cogida = useRef<Tarea>(undefined);
  const origen = useRef<Element>(null);
  const zona = useRef<HTMLDivElement>(null);

  const abierta = ficha && buscarTarea(tareas, ficha.id);
  const hayVentana = cambiando !== undefined || preguntando !== undefined;
  const cerrar = () => {
    setCambiando(undefined);
    setPreguntando(undefined);
  };
  const cerrarLaFicha = () => setFicha((actual) => (actual === ficha ? undefined : actual));
  const preguntarSiSeRepite = (tarea: Tarea, hacer: Pregunta['hacer']) => {
    setFicha(undefined);
    setCambiando(undefined);
    if (tarea.repeticion && !tarea.hechaEl) setPreguntando({ tarea, hacer });
    else hacer('soloEsta');
  };
  const pedirQueSeMueva = (tarea: Tarea, dia: string | undefined) => {
    setCambiando(undefined);
    if (tarea.dia === dia) return;
    preguntarSiSeRepite(tarea, (alcance) =>
      setHecho({
        ...mover({ tarea, dia, alcance, hoy }),
        aviso: `${nombrarTarea(tarea, departamento)}, ${redactarAlDia(dia, hoy)}`,
      }),
    );
  };
  const pedirQueSeBorre = (tarea: Tarea) =>
    preguntarSiSeRepite(tarea, (alcance) =>
      setHecho({
        ...borrar({ tarea, alcance, hoy }),
        aviso: `Borrado: ${nombrarTarea(tarea, departamento)}`,
      }),
    );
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
          if (cogida.current) pedirQueSeMueva(cogida.current, dia);
        },
        alCambiarDia: (tarea) => {
          origen.current = document.activeElement;
          setCambiando(tarea);
        },
        alAbrirFicha: ({ id }, desde) => {
          origen.current = desde;
          setFicha({ id, origen: desde.closest('[data-tarea]') ?? desde });
        },
      }}
    >
      <div ref={zona} tabIndex={-1} className="outline-none">
        {children}
      </div>
      <Globo
        etiqueta="La tarea"
        estaAbierto={abierta !== undefined}
        origen={ficha?.origen ?? null}
        alCerrar={cerrarLaFicha}
        devolverElFoco={devolverElFoco}
      >
        {abierta && (
          <FichaDeTarea
            key={abierta.id}
            tarea={abierta}
            alCambiarDia={() => {
              setFicha(undefined);
              setCambiando(abierta);
            }}
            alBorrar={() => pedirQueSeBorre(abierta)}
            alCerrar={cerrarLaFicha}
          />
        )}
      </Globo>
      <Dialog open={hayVentana} onOpenChange={cerrar}>
        <DialogContent finalFocus={devolverElFoco}>
          {cambiando && (
            <CambiarDia
              tarea={cambiando}
              hoy={hoy}
              alElegir={(dia) => pedirQueSeMueva(cambiando, dia)}
            />
          )}
          {preguntando && (
            <SoloEstaOTodas
              tarea={preguntando.tarea}
              alElegir={(alcance) => {
                setPreguntando(undefined);
                preguntando.hacer(alcance);
              }}
            />
          )}
        </DialogContent>
      </Dialog>
      <AvisoDeMover
        aviso={hecho?.despues === tareas ? hecho.aviso : undefined}
        alDeshacer={() => {
          if (hecho) restaurar(hecho.antes);
          zona.current?.focus({ preventScroll: true });
        }}
        alAcabar={() => setHecho(undefined)}
      />
    </ContextoDeMover>
  );
}
