import { Popover } from '@base-ui/react/popover';
import { cn } from 'cn';
import { type ReactNode, type RefObject, useEffect, useEffectEvent, useState } from 'react';
import { createPortal } from 'react-dom';

import { FLOTA } from '../../../compartido/interfaz/flota';
import { useEsEstrecha } from '../../../compartido/movimiento/useEsEstrecha';

export const MS_DE_LA_CAJITA = 6000;
const PX_DE_SEPARACION = 8;
const CAMPO_DE_LA_CAJITA = '[data-slot="cajita"] input';

interface PropiedadesCajita {
  ref: RefObject<HTMLDivElement | null>;
  espera: boolean;
  paso: string;
  buscarAncla: () => DOMRect;
  alCerrar: () => void;
  children: ReactNode;
}

export function Cajita({ ref, espera, paso, buscarAncla, alCerrar, children }: PropiedadesCajita) {
  const esEstrecha = useEsEstrecha();
  const [laEstaMirando, setLaEstaMirando] = useState(false);
  const cerrar = useEffectEvent(alCerrar);
  const seVaSola = !espera && !laEstaMirando;

  useEffect(() => {
    const escuchar = (evento: KeyboardEvent) => {
      if (evento.key !== 'Escape') return;
      if (evento.target instanceof Element && evento.target.matches(CAMPO_DE_LA_CAJITA)) return;
      evento.preventDefault();
      evento.stopImmediatePropagation();
      cerrar();
    };
    globalThis.addEventListener('keydown', escuchar, { capture: true });
    return () => globalThis.removeEventListener('keydown', escuchar, { capture: true });
  }, []);

  const contenido = (
    <div
      ref={ref}
      tabIndex={-1}
      className="flex flex-col gap-2 p-4 outline-none"
      onPointerEnter={({ pointerType }) => setLaEstaMirando(pointerType === 'mouse')}
      onPointerLeave={() => setLaEstaMirando(false)}
      onFocus={({ target }) => setLaEstaMirando(target.matches(':focus-visible'))}
      onBlur={({ currentTarget }) => setLaEstaMirando(currentTarget.matches(':hover'))}
    >
      {children}
      {seVaSola && <CuentaAtras key={paso} alAcabar={alCerrar} />}
    </div>
  );

  if (esEstrecha) {
    return createPortal(
      <section
        data-slot="cajita"
        aria-label="Lo que acabas de cambiar"
        className={cn(
          FLOTA,
          'fixed inset-x-margen bottom-[calc(var(--spacing-margen)+env(safe-area-inset-bottom,0px))] z-50 mx-auto max-w-70',
        )}
      >
        {contenido}
      </section>,
      document.body,
    );
  }

  return (
    <Popover.Root open>
      <Popover.Portal>
        <Popover.Positioner
          anchor={{
            getBoundingClientRect: buscarAncla,
          }}
          side="right"
          align="start"
          sideOffset={PX_DE_SEPARACION}
          collisionPadding={PX_DE_SEPARACION}
          collisionAvoidance={{ side: 'flip', align: 'shift', fallbackAxisSide: 'end' }}
          className="z-50"
        >
          <Popover.Popup
            data-slot="cajita"
            aria-label="Lo que acabas de cambiar"
            initialFocus={false}
            finalFocus={false}
            className={cn(FLOTA, 'w-70 outline-none')}
          >
            {contenido}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

function CuentaAtras({ alAcabar }: { alAcabar: () => void }) {
  const acabar = useEffectEvent(alAcabar);

  useEffect(() => {
    const cuenta = setTimeout(() => acabar(), MS_DE_LA_CAJITA);
    return () => clearTimeout(cuenta);
  }, []);

  return null;
}
