import { cn } from 'cn';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router';

import { CRISTAL } from '../compartido/composicion/cristal';
import { SobreLaOficina } from '../compartido/composicion/SobreLaOficina';
import { TituloConFoco } from '../compartido/errores/TituloConFoco';
import { Retrato } from '../compartido/ilustraciones/Retrato';
import { BotonDeSalir } from './BotonDeSalir';
import { Seguridad } from './seguridad/Seguridad';

export function PaginaConfiguracion() {
  return (
    <SobreLaOficina>
      <div className="flex min-h-dvh items-start justify-center p-margen lateral:py-12">
        <div
          data-tarjeta
          className={cn(
            'flex w-full max-w-180 flex-col gap-6 rounded-cristal p-4 shadow-superficie md:p-10',
            CRISTAL,
          )}
        >
          <header className="flex items-center gap-2">
            <Link
              to="/"
              aria-label="Volver a la oficina"
              className="grid size-toque shrink-0 place-items-center rounded-base text-principal outline-principal hover:bg-principal-suave focus-visible:outline-3"
            >
              <ArrowLeft aria-hidden className="size-5" />
            </Link>
            <Retrato de="hogar" tamanio="pequenio" />
            <div className="text-2xl font-extrabold">
              <TituloConFoco>Seguridad</TituloConFoco>
            </div>
          </header>
          <Seguridad />
          <BotonDeSalir />
        </div>
      </div>
    </SobreLaOficina>
  );
}
