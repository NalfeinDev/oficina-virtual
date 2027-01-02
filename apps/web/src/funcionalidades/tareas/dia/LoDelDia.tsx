import { type KeyboardEvent, type ReactNode, use, useId, useRef, useState } from 'react';

import { ContextoDelPanel } from '../ContextoDelPanel';
import { ListaDeTareas } from '../lista/ListaDeTareas';
import { ListaQueSeDesplaza } from '../lista/ListaQueSeDesplaza';
import type { Tarea } from '../tarea';
import { FRASES_DE_LOS_AGENTES } from '../vacio/frases';
import { NadaEnLaLista } from './SinNadaPorHacer';

const PESTANIAS = [
  ['porHacer', 'Por hacer'],
  ['hechas', 'Hechas'],
  ['algunDia', 'Algún día'],
] as const;
const SENTIDOS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };

type Pestania = (typeof PESTANIAS)[number][0];

interface PropiedadesLoDelDia {
  listas: Record<Pestania, Tarea[]>;
  cuantas: Record<Pestania, number>;
  siNoQuedaNada: ReactNode;
}

export function LoDelDia({ listas, cuantas, siNoQuedaNada }: PropiedadesLoDelDia) {
  const { departamento, celebrando } = use(ContextoDelPanel);
  const id = useId();
  const pestanias = useRef<HTMLDivElement>(null);
  const [elegida, setElegida] = useState<Pestania>('porHacer');
  const cambiarConFlechas = (evento: KeyboardEvent) => {
    const sentido = SENTIDOS[evento.key];
    if (!sentido) return;
    evento.preventDefault();
    const posicion = PESTANIAS.findIndex(([cual]) => cual === elegida) + sentido;
    const [otra] = PESTANIAS.at(posicion % PESTANIAS.length) ?? PESTANIAS[0];
    setElegida(otra);
    pestanias.current?.querySelector<HTMLElement>(`[data-pestania="${otra}"]`)?.focus();
  };
  const siEstaVacia = {
    porHacer: siNoQuedaNada,
    hechas: <NadaEnLaLista>Aquí irá cayendo lo que hagas.</NadaEnLaLista>,
    algunDia: <NadaEnLaLista>{`«${FRASES_DE_LOS_AGENTES[departamento].algunDia}»`}</NadaEnLaLista>,
  };

  return (
    <section
      aria-label="Las tareas del día"
      className="flex flex-col gap-2 lateral:shrink-0 lateral:grow"
    >
      <div ref={pestanias} role="tablist" aria-label="Las tareas del día" className="-mx-2 flex">
        {PESTANIAS.map(([cual, nombre]) => (
          <button
            key={cual}
            type="button"
            role="tab"
            id={`${id}-pestania-${cual}`}
            data-pestania={cual}
            aria-selected={cual === elegida}
            aria-controls={`${id}-lista`}
            tabIndex={cual === elegida ? 0 : -1}
            className="relative flex min-h-8 cursor-pointer items-center gap-1 rounded-minimo px-2 text-base last:ml-auto font-medium outline-principal transition-colors after:absolute after:inset-x-0 after:-inset-y-2 not-aria-selected:text-tinta-suave not-aria-selected:hover:text-tinta focus-visible:outline-3 aria-selected:bg-principal/25 aria-selected:text-tinta motion-reduce:transition-none"
            onClick={() => setElegida(cual)}
            onKeyDown={cambiarConFlechas}
          >
            {nombre}{' '}
            <span
              data-celebra={(cual === 'hechas' && celebrando !== undefined) || undefined}
              className="tabular-nums data-celebra:animate-contar motion-reduce:data-celebra:animate-none"
            >
              {cuantas[cual]}
            </span>
          </button>
        ))}
      </div>
      <ListaQueSeDesplaza key={elegida}>
        <div
          role="tabpanel"
          id={`${id}-lista`}
          aria-labelledby={`${id}-pestania-${elegida}`}
          className="flex min-w-0 grow flex-col transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0"
        >
          {listas[elegida].length > 0 ? (
            <ListaDeTareas tareas={listas[elegida]} />
          ) : (
            siEstaVacia[elegida]
          )}
        </div>
      </ListaQueSeDesplaza>
    </section>
  );
}
