import { Popover } from '@base-ui/react/popover';
import { cn } from 'cn';
import { type ReactNode, useEffect, useRef, useState } from 'react';

import { useEsEstrecha } from '../movimiento/useEsEstrecha';
import { Dialog, DialogContent } from './dialog';
import { FLOTA } from './flota';

const PX_DE_SEPARACION = 8;

const EN_LA_ESQUINA = {
  getBoundingClientRect: () => new DOMRect(innerWidth - PX_DE_SEPARACION, innerHeight, 0, 0),
};

interface PropiedadesGlobo {
  etiqueta: string;
  estaAbierto: boolean;
  origen: Element | null;
  alCerrar: () => void;
  devolverElFoco: () => HTMLElement | null;
  children: ReactNode;
}

export function Globo({
  etiqueta,
  estaAbierto,
  origen,
  alCerrar,
  devolverElFoco,
  children,
}: PropiedadesGlobo) {
  const esEstrecha = useEsEstrecha();
  const [ultimaEtiqueta, setUltimaEtiqueta] = useState(etiqueta);
  if (estaAbierto && etiqueta !== ultimaEtiqueta) setUltimaEtiqueta(etiqueta);
  const comunes = { 'aria-label': ultimaEtiqueta, initialFocus: false, finalFocus: devolverElFoco };
  const vista = <Vista key={ultimaEtiqueta}>{children}</Vista>;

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
    <Popover.Root open={estaAbierto} onOpenChange={alCerrar}>
      <Popover.Portal>
        <Popover.Positioner
          anchor={origen ? pegarA(origen) : EN_LA_ESQUINA}
          side="left"
          align="start"
          sideOffset={PX_DE_SEPARACION}
          collisionPadding={PX_DE_SEPARACION}
          collisionAvoidance={{ side: 'flip', align: 'shift', fallbackAxisSide: 'end' }}
          className="z-50"
        >
          <Popover.Popup
            {...comunes}
            data-slot="globo"
            className={cn(
              FLOTA,
              'barra-fina max-h-(--available-height) w-96 overflow-y-auto p-4 outline-none',
            )}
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
