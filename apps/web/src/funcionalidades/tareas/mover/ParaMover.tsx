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
import type { Cambio } from '../datos/corregir';
import { leerLaSerie } from '../datos/repetidas';
import type { Tarea } from '../tarea';
import { useFicha } from '../useFicha';
import { buscarDondePegarla } from './buscar-donde-pegarla';
import { CajitaDeLoHecho } from './CajitaDeLoHecho';
import { ContextoDeMover } from './ContextoDeMover';
import { GloboDeTarea, type Vista } from './GloboDeTarea';
import { useArrastrar } from './useArrastrar';
import { useLoHecho } from './useLoHecho';

export function ParaMover({ children }: { children: ReactNode }) {
  const { hoy } = use(ContextoDelPanel);
  const ficha = useFicha();
  const hayFicha = ficha.tarea !== undefined;
  const loHecho = useLoHecho();
  const [vista, setVista] = useState<Vista>();
  const [ancla, setAncla] = useState<Element | null>(null);
  const cogida = useRef<Tarea>(undefined);
  const origen = useRef<Element>(null);
  const origenDeLaFicha = useRef<Element>(null);
  const zona = useRef<HTMLDivElement>(null);
  const arrastre = useArrastrar(() => {
    if (cogida.current) loHecho.avisarDeQueYaPaso(cogida.current);
  });

  const cerrar = () => setVista((actual) => (actual === vista ? undefined : actual));
  const seguirEnLaFicha = (id: string | undefined) => {
    if (hayFicha && id) ficha.seguir(id);
  };
  const mover = (tarea: Tarea, dia: string | undefined) => {
    setVista(undefined);
    if (tarea.dia !== dia) seguirEnLaFicha(loHecho.mover(tarea, dia));
  };
  const corregir = (tarea: Tarea, cambio: Cambio) => {
    const esLaRepeticion = 'repeticion' in cambio;
    loHecho.cambiar(tarea, cambio, esLaRepeticion ? 'todas' : 'soloEsta');
    if (esLaRepeticion) seguirEnLaFicha(leerLaSerie(tarea.id));
  };
  const elegirFoco = ({ current }: RefObject<Element | null>) =>
    current instanceof HTMLElement && current.isConnected ? current : zona.current;
  const volverALaLista = useEffectEvent(() => elegirFoco(origenDeLaFicha)?.focus());
  useEffect(() => {
    if (!hayFicha) return undefined;
    return () => volverALaLista();
  }, [hayFicha]);
  const salirDeLaCajita = (hacer: () => void) => () => {
    if (document.activeElement?.closest('[data-slot="cajita"]')) {
      zona.current?.focus({ preventScroll: true });
    }
    hacer();
  };

  return (
    <ContextoDeMover
      value={{
        ...arrastre,
        alCoger: (tarea) => {
          cogida.current = tarea;
          origen.current = null;
        },
        puedeCaerEn: (dia) => dia >= hoy && cogida.current?.dia !== dia,
        alSoltarEn: (dia) => {
          if (cogida.current) mover(cogida.current, dia);
        },
        alPasarAHoy: loHecho.pasarAHoy,
        alDarPorHecha: loHecho.darPorHecha,
        alAbrirFicha: ({ id }, desde) => {
          origenDeLaFicha.current = desde;
          ficha.abrir(id);
        },
        alVolver: ficha.volver,
        alBorrar: (tarea) => {
          ficha.volver();
          loHecho.borrar(tarea);
        },
        alDuplicar: (tarea) => ficha.seguir(loHecho.duplicar(tarea)),
        alCorregir: corregir,
        alElegirDato: (dato, { id }, desde) => {
          origen.current = desde;
          setAncla(desde.closest('[data-tarea]') ?? desde);
          setVista({ que: dato, id: dato === 'repetir' ? leerLaSerie(id) : id });
        },
        devolverElFoco: () => elegirFoco(origenDeLaFicha),
      }}
    >
      <div
        ref={zona}
        tabIndex={-1}
        data-arrastrando={arrastre.estaArrastrando || undefined}
        className="group/mover outline-none lateral:flex lateral:shrink-0 lateral:grow lateral:flex-col"
      >
        {children}
      </div>
      <output className="sr-only">{loHecho.hecho?.titulo}</output>
      <GloboDeTarea
        vista={vista}
        origen={ancla}
        alMover={mover}
        alCambiar={corregir}
        alCerrar={cerrar}
        devolverElFoco={() => elegirFoco(origen)}
      />
      {loHecho.hecho && !vista && !arrastre.estaArrastrando && (
        <CajitaDeLoHecho
          key={loHecho.hecho.clave}
          loHecho={loHecho}
          buscarAncla={() => buscarDondePegarla(zona.current, loHecho.tarea, loHecho.hecho)}
          alCambiarTodas={() => seguirEnLaFicha(loHecho.cambiarTodas())}
          alDeshacer={salirDeLaCajita(() => seguirEnLaFicha(loHecho.deshacer()))}
          alCerrar={salirDeLaCajita(loHecho.olvidar)}
        />
      )}
    </ContextoDeMover>
  );
}
