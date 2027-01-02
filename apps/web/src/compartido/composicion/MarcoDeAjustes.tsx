import { cn } from 'cn';
import type { ReactNode } from 'react';
import type { To } from 'react-router';

import { TituloConFoco } from '../errores/TituloConFoco';
import { CRISTAL } from './cristal';
import { EnlaceDeVolver } from './EnlaceDeVolver';
import { SobreLaOficina } from './SobreLaOficina';

interface PropiedadesMarcoDeAjustes {
  titulo: string;
  volver: { a: To; texto: string };
  accion?: ReactNode;
  children: ReactNode;
}

export function MarcoDeAjustes({ titulo, volver, accion, children }: PropiedadesMarcoDeAjustes) {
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
          <header className="flex flex-wrap items-center gap-2">
            <EnlaceDeVolver {...volver} />
            <div className="min-w-0 flex-1 text-pagina font-extrabold max-md:line-clamp-2 max-md:text-xl max-md:wrap-anywhere md:truncate">
              <TituloConFoco>{titulo}</TituloConFoco>
            </div>
            {accion}
          </header>
          {children}
        </div>
      </div>
    </SobreLaOficina>
  );
}
