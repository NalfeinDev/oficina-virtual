import type { ReactNode } from 'react';

import { SobreLaOficina } from '../compartido/composicion/SobreLaOficina';
import { Tarjeta } from '../compartido/composicion/Tarjeta';
import { CabeceraDeAcceso } from './CabeceraDeAcceso';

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
        <CabeceraDeAcceso titulo={titulo} frase={frase} />
        <div className="flex flex-col gap-4 justo:gap-3">{children}</div>
      </Tarjeta>
    </SobreLaOficina>
  );
}
