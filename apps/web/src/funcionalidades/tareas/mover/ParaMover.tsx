import { type ReactNode, use, useRef, useState } from 'react';

import { redactarAlDia } from '../../../compartido/fechas/redactar-dia';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { nombrarTarea } from '../contar-tarea';
import type { Alcance } from '../datos/mover';
import type { Tarea } from '../tarea';
import { useCambiosDeTareas, useTareas } from '../tareas.consultas';
import { AvisoDeMover } from './AvisoDeMover';
import { ContextoDeMover } from './ContextoDeMover';
import { GloboDeTarea, type Vista } from './GloboDeTarea';
import { useMotor } from './useMotor';

interface Cambio {
  aviso: string;
  antes: Tarea[];
  despues: Tarea[];
}

export function ParaMover({ hoy, children }: { hoy: string; children: ReactNode }) {
  const { departamento } = use(ContextoDelPanel);
  const motor = useMotor();
  const tareas = useTareas();
  const { mover, borrar, restaurar } = useCambiosDeTareas();
  const [vista, setVista] = useState<Vista>();
  const [ancla, setAncla] = useState<Element | null>(null);
  const [hecho, setHecho] = useState<Cambio>();
  const cogida = useRef<Tarea>(undefined);
  const origen = useRef<Element>(null);
  const zona = useRef<HTMLDivElement>(null);

  const cerrar = () => setVista((actual) => (actual === vista ? undefined : actual));
  const abrir = (nueva: Vista, desde: Element | null) => {
    origen.current = desde;
    setAncla(desde?.closest('[data-tarea]') ?? desde);
    setVista(nueva);
  };
  const preguntarSiSeRepite = (tarea: Tarea, hacer: (alcance: Alcance) => void) => {
    if (tarea.repeticion && !tarea.hechaEl) {
      setVista({ que: 'pregunta', tarea, hacer });
      return;
    }
    setVista(undefined);
    hacer('soloEsta');
  };
  const pedirQueSeMueva = (tarea: Tarea, dia: string | undefined) => {
    if (tarea.dia === dia) {
      setVista(undefined);
      return;
    }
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
        alSoltarEn: (dia, sobre) => {
          setAncla(sobre);
          if (cogida.current) pedirQueSeMueva(cogida.current, dia);
        },
        alCambiarDia: (tarea, desde) => abrir({ que: 'dia', tarea }, desde),
        alAbrirFicha: ({ id }, desde) => abrir({ que: 'ficha', id }, desde),
      }}
    >
      <div ref={zona} tabIndex={-1} className="outline-none">
        {children}
      </div>
      <GloboDeTarea
        vista={vista}
        origen={ancla}
        alVer={setVista}
        alMover={pedirQueSeMueva}
        alBorrar={pedirQueSeBorre}
        alCerrar={cerrar}
        devolverElFoco={devolverElFoco}
      />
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
