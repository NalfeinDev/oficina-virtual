import {
  type ReactNode,
  type RefObject,
  use,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react';

import { ContextoDelPanel } from '../ContextoDelPanel';
import type { Alcance } from '../datos/mover';
import type { Tarea } from '../tarea';
import { useFicha } from '../useFicha';
import { AvisosDeLoHecho } from './AvisosDeLoHecho';
import { useLoHecho } from './useLoHecho';
import { ContextoDeMover } from './ContextoDeMover';
import { GloboDeTarea, type Vista } from './GloboDeTarea';
import { useMotor } from './useMotor';

export function ParaMover({ children }: { children: ReactNode }) {
  const { hoy } = use(ContextoDelPanel);
  const motor = useMotor();
  const ficha = useFicha();
  const hayFicha = ficha.tarea !== undefined;
  const loHecho = useLoHecho();
  const [vista, setVista] = useState<Vista>();
  const [ancla, setAncla] = useState<Element | null>(null);
  const cogida = useRef<Tarea>(undefined);
  const origen = useRef<Element>(null);
  const origenDeLaFicha = useRef<Element>(null);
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
    preguntarSiSeRepite(tarea, (alcance) => {
      const id = loHecho.mover(tarea, dia, alcance);
      if (hayFicha && id) ficha.seguir(id);
    });
  };
  const elegirFoco = ({ current }: RefObject<Element | null>) =>
    current instanceof HTMLElement && current.isConnected ? current : zona.current;
  const volverALaLista = useEffectEvent(() => elegirFoco(origenDeLaFicha)?.focus());
  useEffect(() => {
    if (!hayFicha) return undefined;
    return () => volverALaLista();
  }, [hayFicha]);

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
        alAbrirFicha: ({ id }, desde) => {
          origenDeLaFicha.current = desde;
          ficha.abrir(id);
        },
        alVolver: ficha.volver,
        alBorrar: (tarea) =>
          preguntarSiSeRepite(tarea, (alcance) => {
            ficha.volver();
            loHecho.borrar(tarea, alcance);
          }),
        devolverElFoco: () => elegirFoco(origenDeLaFicha),
      }}
    >
      <div ref={zona} tabIndex={-1} className="outline-none">
        {children}
      </div>
      <GloboDeTarea
        vista={vista}
        origen={ancla}
        alMover={pedirQueSeMueva}
        alCambiar={(tarea, cambio) =>
          preguntarSiSeRepite(tarea, (alcance) => loHecho.cambiar(tarea, cambio, alcance))
        }
        alCerrar={cerrar}
        devolverElFoco={() => elegirFoco(origen)}
      />
      <AvisosDeLoHecho
        loHecho={{
          ...loHecho,
          deshacer: () => {
            const id = loHecho.deshacer();
            if (hayFicha && id) ficha.seguir(id);
          },
        }}
        alResponder={() => zona.current?.focus({ preventScroll: true })}
      />
    </ContextoDeMover>
  );
}
