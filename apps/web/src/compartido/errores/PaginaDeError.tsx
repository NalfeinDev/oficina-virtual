import { useEffect, useRef } from 'react';

import type { Fallo } from './fallos';
import { PantallaDeError } from './PantallaDeError';

interface PropiedadesPaginaDeError {
  fallo: Fallo;
  alPulsar: () => void;
  identificador?: string;
}

export function PaginaDeError({ fallo, alPulsar, identificador }: PropiedadesPaginaDeError) {
  const titulo = useRef<HTMLHeadingElement>(null);
  useEffect(() => titulo.current?.focus(), []);

  return (
    <main className="grid min-h-dvh place-items-center bg-fondo p-margen">
      <div className="rounded-superficie bg-superficie shadow-superficie">
        <PantallaDeError
          fallo={fallo}
          alPulsar={alPulsar}
          identificador={identificador}
          tituloDeLaPagina={titulo}
        />
      </div>
    </main>
  );
}
