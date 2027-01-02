import { type ReactNode, use, useRef, useState } from 'react';

import { ContextoDelPanel } from '../ContextoDelPanel';
import type { Alcance } from '../datos/mover';
import type { Tarea } from '../tarea';
import { AvisosDeLoHecho } from './AvisosDeLoHecho';
import { useLoHecho } from './useLoHecho';
import { ContextoDeMover } from './ContextoDeMover';
import { GloboDeTarea, type Vista } from './GloboDeTarea';
import { useMotor } from './useMotor';

export function ParaMover({ children }: { children: ReactNode }) {
  const { hoy } = use(ContextoDelPanel);
  const motor = useMotor();
  const loHecho = useLoHecho();
  const [vista, setVista] = useState<Vista>();
  const [ancla, setAncla] = useState<Element | null>(null);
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
    hacer('soloEsta');
  };
  const pedirQueSeMueva = (tarea: Tarea, dia: string | undefined) => {
    setVista(undefined);
    if (tarea.dia === dia) return;
    preguntarSiSeRepite(tarea, (alcance) => loHecho.mover(tarea, dia, alcance));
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
        alSoltarEn: (dia, sobre) => {
          setAncla(sobre);
          if (cogida.current) pedirQueSeMueva(cogida.current, dia);
        },
        alCambiarDia: ({ id }, desde) => abrir({ que: 'dia', id }, desde),
        alPasarAHoy: loHecho.pasarAHoy,
        alDarPorHecha: loHecho.darPorHecha,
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
        alCambiar={(tarea, cambio) =>
          preguntarSiSeRepite(tarea, (alcance) => loHecho.cambiar(tarea, cambio, alcance))
        }
        alBorrar={(tarea) => {
          cerrar();
          preguntarSiSeRepite(tarea, (alcance) => loHecho.borrar(tarea, alcance));
        }}
        alCerrar={cerrar}
        devolverElFoco={devolverElFoco}
      />
      <AvisosDeLoHecho
        loHecho={loHecho}
        alResponder={() => zona.current?.focus({ preventScroll: true })}
      />
    </ContextoDeMover>
  );
}
