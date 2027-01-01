import type { ReactNode } from 'react';

import { TituloConFoco } from '../errores/TituloConFoco';

interface PropiedadesCabeceraDeAcceso {
  titulo: ReactNode;
  frase: string;
  enfocaElTitulo?: boolean | undefined;
}

export function CabeceraDeAcceso({
  titulo,
  frase,
  enfocaElTitulo = false,
}: PropiedadesCabeceraDeAcceso) {
  return (
    <>
      <div className="text-2xl font-extrabold md:text-3xl md:text-balance">
        {enfocaElTitulo ? <TituloConFoco>{titulo}</TituloConFoco> : <h1>{titulo}</h1>}
      </div>
      <p className="mt-2 mb-4 leading-6 text-tinta-suave md:mb-6 md:leading-7 md:text-balance md:justo:mb-4">
        {frase}
      </p>
    </>
  );
}
