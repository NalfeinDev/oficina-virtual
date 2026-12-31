import { type ReactNode, useEffect, useRef } from 'react';

import type { Fallo } from './fallos';
import { PantallaDeError } from './PantallaDeError';

interface PropiedadesPaginaDeError {
  fallo: Fallo;
  alPulsar: () => void;
  identificador?: string | undefined;
  esperaEnSegundos?: number | undefined;
  children?: ReactNode;
}

export function PaginaDeError({
  fallo,
  alPulsar,
  identificador,
  esperaEnSegundos,
  children,
}: PropiedadesPaginaDeError) {
  const titulo = useRef<HTMLHeadingElement>(null);
  useEffect(() => titulo.current?.focus(), []);

  return (
    <main className="grid min-h-dvh place-items-center bg-fondo p-margen">
      <div className="rounded-superficie bg-superficie text-tinta shadow-superficie">
        <PantallaDeError
          fallo={fallo}
          alPulsar={alPulsar}
          identificador={identificador}
          esperaEnSegundos={esperaEnSegundos}
          tituloDeLaPagina={titulo}
        />
        {children}
      </div>
    </main>
  );
}
