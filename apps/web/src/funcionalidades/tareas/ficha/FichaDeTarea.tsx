import { use, useEffect, useRef, useState } from 'react';

import { Button } from '../../../compartido/interfaz/button';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { ContextoDeMover } from '../mover/ContextoDeMover';
import type { Tarea } from '../tarea';
import { CabeceraDeLaFicha } from './CabeceraDeLaFicha';
import { Descripcion } from './Descripcion';
import { LoQueLeFalta } from './LoQueLeFalta';
import { DatosDeLaFicha } from './DatosDeLaFicha';
import { contarDeDondeViene } from './redactar-ficha';

export function FichaDeTarea({ tarea }: { tarea: Tarea }) {
  const { hoy } = use(ContextoDelPanel);
  const { alVolver, alBorrar, alDuplicar } = use(ContextoDeMover);
  const [describe, setDescribe] = useState(false);
  const caja = useRef<HTMLElement>(null);
  useEffect(() => caja.current?.focus({ preventScroll: true }), []);

  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Esc vuelve a la lista desde cualquier sitio de la ficha
    <section
      ref={caja}
      data-slot="ficha"
      tabIndex={-1}
      aria-label="La tarea"
      className="sobre-cristal flex size-full flex-col overflow-hidden bg-superficie text-base text-tinta outline-none transition-[translate,opacity] duration-200 ease-out motion-reduce:transition-none dark:scheme-dark starting:translate-x-4 starting:opacity-0"
      onKeyDown={(evento) => {
        if (evento.key !== 'Escape') return;
        evento.preventDefault();
        evento.stopPropagation();
        alVolver();
      }}
    >
      <CabeceraDeLaFicha tarea={tarea} />
      <div className="barra-fina flex min-h-0 grow flex-col gap-4 overflow-y-auto overscroll-contain p-4">
        <Descripcion tarea={tarea} seEdita={describe} alEditar={setDescribe} />
        <DatosDeLaFicha tarea={tarea} />
        <p className="text-sm text-tinta-suave">{contarDeDondeViene(tarea, hoy)}</p>
        <LoQueLeFalta
          tarea={tarea}
          faltaLaDescripcion={!tarea.descripcion && !describe}
          alDescribir={() => setDescribe(true)}
        />
        <div className="-mx-4 mt-auto flex">
          <Button variant="ligero" size="accion" onClick={() => alDuplicar(tarea)}>
            Duplicar
          </Button>
          <Button
            variant="ligero"
            size="accion"
            onClick={({ currentTarget }) => alBorrar(tarea, currentTarget)}
          >
            Borrar
          </Button>
        </div>
      </div>
    </section>
  );
}
