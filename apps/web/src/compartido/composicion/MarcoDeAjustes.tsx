import { cn } from 'cn';
import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, type To } from 'react-router';

import { TituloConFoco } from '../errores/TituloConFoco';
import { useEsEstrecha } from '../movimiento/useEsEstrecha';
import { CRISTAL } from './cristal';
import { SobreLaOficina } from './SobreLaOficina';

interface PropiedadesMarcoDeAjustes {
  titulo: string;
  volver: { a: To; texto: string };
  accion?: ReactNode;
  children: ReactNode;
}

export function MarcoDeAjustes({ titulo, volver, accion, children }: PropiedadesMarcoDeAjustes) {
  const esEstrecha = useEsEstrecha();

  return (
    <SobreLaOficina>
      <div className="flex min-h-dvh items-start justify-center p-margen lateral:py-12">
        <div
          data-tarjeta
          className={cn(
            'flex w-full max-w-180 flex-col gap-8 rounded-cristal p-4 shadow-superficie md:p-10',
            CRISTAL,
          )}
        >
          <header className="flex items-center gap-2">
            <Link
              to={volver.a}
              aria-label={volver.texto}
              className="relative -ml-1 shrink-0 rounded-pequenio text-principal outline-principal after:absolute after:top-1/2 after:left-1/2 after:size-11 after:-translate-1/2 hover:text-principal-pulsado focus-visible:outline-3"
            >
              <ArrowLeft aria-hidden className="size-6" />
            </Link>
            <div className="min-w-0 flex-1 truncate text-pagina font-extrabold">
              <TituloConFoco>{titulo}</TituloConFoco>
            </div>
            {!esEstrecha && accion}
          </header>
          {children}
          {esEstrecha && accion}
        </div>
      </div>
    </SobreLaOficina>
  );
}
