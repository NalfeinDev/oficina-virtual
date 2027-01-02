import { Popover } from '@base-ui/react/popover';
import { type ReactNode, useEffect, useRef } from 'react';

import { useEsEstrecha } from '../movimiento/useEsEstrecha';
import { Dialog, DialogContent } from './dialog';

interface PropiedadesGlobo {
  etiqueta: string;
  estaAbierto: boolean;
  seCierraDesdeFuera?: boolean;
  origen: Element | null;
  alCerrar: () => void;
  devolverElFoco: () => HTMLElement | null;
  children: ReactNode;
}

export function Globo({
  etiqueta,
  estaAbierto,
  seCierraDesdeFuera = true,
  origen,
  alCerrar,
  devolverElFoco,
  children,
}: PropiedadesGlobo) {
  const esEstrecha = useEsEstrecha();
  const comunes = { 'aria-label': etiqueta, initialFocus: false, finalFocus: devolverElFoco };
  const vista = <Vista key={etiqueta}>{children}</Vista>;

  if (esEstrecha) {
    return (
      <Dialog open={estaAbierto} onOpenChange={alCerrar}>
        <DialogContent {...comunes} forma="hoja">
          {vista}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Popover.Root
      open={estaAbierto}
      onOpenChange={(_, { reason }) => {
        if (seCierraDesdeFuera || reason === 'escape-key') alCerrar();
      }}
    >
      <Popover.Portal>
        <Popover.Positioner
          anchor={origen && pegarA(origen)}
          side="left"
          align="start"
          sideOffset={24}
          collisionPadding={16}
          className="z-50"
        >
          <Popover.Popup
            {...comunes}
            data-slot="globo"
            className="sobre-cristal barra-fina max-h-(--available-height) w-96 overflow-y-auto rounded-base bg-superficie p-4 text-base text-tinta shadow-superficie outline-none dark:border dark:border-filo dark:scheme-dark"
          >
            {vista}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

function Vista({ children }: { children: ReactNode }) {
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => caja.current?.focus({ preventScroll: true }), []);

  return (
    <div ref={caja} tabIndex={-1} className="flex flex-col gap-4 outline-none">
      {children}
    </div>
  );
}

function pegarA(origen: Element) {
  let ultimoSitio = origen.getBoundingClientRect();
  return {
    contextElement: origen,
    getBoundingClientRect: () => {
      if (origen.isConnected) ultimoSitio = origen.getBoundingClientRect();
      return ultimoSitio;
    },
  };
}
