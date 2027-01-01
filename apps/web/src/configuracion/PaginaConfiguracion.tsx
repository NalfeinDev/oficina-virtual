import { cn } from 'cn';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router';

import { CRISTAL } from '../compartido/composicion/cristal';
import { SobreLaOficina } from '../compartido/composicion/SobreLaOficina';
import { TituloConFoco } from '../compartido/errores/TituloConFoco';
import { BotonDeSalir } from './BotonDeSalir';
import { Seguridad } from './seguridad/Seguridad';

export function PaginaConfiguracion() {
  return (
    <SobreLaOficina>
      <div className="flex min-h-dvh items-start justify-center p-margen lateral:py-12">
        <div
          data-tarjeta
          className={cn(
            'flex w-full max-w-2xl flex-col gap-8 rounded-cristal px-6 py-8 shadow-superficie lateral:p-10',
            CRISTAL,
          )}
        >
          <header className="flex flex-col items-start gap-2">
            <Link
              to="/"
              className="-ml-2 inline-flex min-h-toque items-center gap-2 rounded-base px-2 text-base font-bold text-principal outline-principal hover:bg-principal-suave focus-visible:outline-3"
            >
              <ArrowLeft aria-hidden className="size-5" />
              Volver a la oficina
            </Link>
            <div className="text-3xl font-extrabold lateral:text-[2.125rem]/[1.15]">
              <TituloConFoco>Configuración</TituloConFoco>
            </div>
          </header>
          <Seguridad />
          <BotonDeSalir />
        </div>
      </div>
    </SobreLaOficina>
  );
}
