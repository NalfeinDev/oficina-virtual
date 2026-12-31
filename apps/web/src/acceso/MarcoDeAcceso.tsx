import type { ReactNode } from 'react';

import { SobreLaOficina } from '../compartido/composicion/SobreLaOficina';
import { Tarjeta } from '../compartido/composicion/Tarjeta';

interface PropiedadesMarcoDeAcceso {
  titulo: string;
  frase: string;
  asomado?: ReactNode;
  children: ReactNode;
}

export function MarcoDeAcceso({ titulo, frase, asomado, children }: PropiedadesMarcoDeAcceso) {
  return (
    <SobreLaOficina>
      <Tarjeta asomado={asomado}>
        <h1 className="text-3xl font-extrabold lateral:text-[2.125rem]/[1.15] text-balance">
          {titulo}
        </h1>
        <p className="mt-2 mb-7 text-tinta-suave justo:mb-4">{frase}</p>
        <div className="flex flex-col gap-4">{children}</div>
      </Tarjeta>
    </SobreLaOficina>
  );
}
