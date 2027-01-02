import { cn } from 'cn';
import type { ReactNode } from 'react';

import { TarjetaConPersonaje } from '../../compartido/composicion/TarjetaConPersonaje';
import { FALLOS } from '../../compartido/errores/fallos';
import { Escena } from '../../compartido/ilustraciones/Escena';

const { escena, frase } = FALLOS.sesionCaducada;

interface PropiedadesMarcoDeSesionCaducada {
  titulo: ReactNode;
  escondeElTitulo: boolean;
  children: ReactNode;
}

export function MarcoDeSesionCaducada({
  titulo,
  escondeElTitulo,
  children,
}: PropiedadesMarcoDeSesionCaducada) {
  return (
    <TarjetaConPersonaje
      esDeCristal
      personaje={<Escena nombre={escena} />}
      className="min-h-svh grid-rows-[repeat(2,min(8rem,15svh))_auto] p-margen md:h-dvh md:min-h-0 md:grid-rows-[repeat(2,minmax(0,min(8rem,15dvh)))_auto]"
    >
      <div className="mb-4 text-center">
        <p className="text-xl leading-7 font-extrabold md:text-balance lateral:text-2xl lateral:leading-8">
          {frase}
        </p>
        <div
          className={cn(
            'mt-2 text-base leading-6 text-tinta-suave md:text-balance',
            escondeElTitulo && 'sr-only',
          )}
        >
          {titulo}
        </div>
      </div>
      <div className="flex flex-col gap-4">{children}</div>
    </TarjetaConPersonaje>
  );
}
