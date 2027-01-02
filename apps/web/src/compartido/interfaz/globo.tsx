import { Popover } from '@base-ui/react/popover';
import { type ReactNode, useEffect, useRef, useState } from 'react';

import { useEsEstrecha } from '../movimiento/useEsEstrecha';
import { Dialog, DialogContent } from './dialog';

const PX_DEL_MARGEN = 16;

const LADOS = {
  izquierda: { side: 'left', align: 'start', sideOffset: 24 },
  arriba: { side: 'top', align: 'end', sideOffset: 16 },
} as const;

const EN_LA_ESQUINA = {
  getBoundingClientRect: () => new DOMRect(innerWidth - PX_DEL_MARGEN, innerHeight, 0, 0),
};

interface PropiedadesGlobo {
  etiqueta: string;
  estaAbierto: boolean;
  seCierraDesdeFuera?: boolean;
  lado?: keyof typeof LADOS;
  origen: Element | null;
  alCerrar: () => void;
  devolverElFoco: () => HTMLElement | null;
  children: ReactNode;
}

export function Globo({
  etiqueta,
  estaAbierto,
  seCierraDesdeFuera = true,
  lado = 'izquierda',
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
    <Popover.Root
      open={estaAbierto}
      onOpenChange={(_, { reason, event }) => {
        if (event.target instanceof Node && origen?.contains(event.target) && lado === 'arriba')
          return;
        if (seCierraDesdeFuera || reason === 'escape-key') alCerrar();
      }}
    >
      <Popover.Portal>
        <Popover.Positioner
          anchor={origen ? pegarA(origen) : EN_LA_ESQUINA}
          {...LADOS[lado]}
          collisionPadding={PX_DEL_MARGEN}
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
  useEffect(() => {
    const primero = caja.current?.querySelector<HTMLElement>('[data-foco-inicial]');
    (primero ?? caja.current)?.focus({ preventScroll: true });
  }, []);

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
