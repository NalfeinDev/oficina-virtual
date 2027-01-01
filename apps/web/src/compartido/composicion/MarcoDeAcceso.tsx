import type { ReactNode } from 'react';

import { SobreLaOficina } from './SobreLaOficina';
import { Tarjeta } from './Tarjeta';
import { CabeceraDeAcceso } from './CabeceraDeAcceso';

interface PropiedadesMarcoDeAcceso {
  titulo: string;
  frase: string;
  enfocaElTitulo?: boolean | undefined;
  asomado?: ReactNode;
  children: ReactNode;
}

export function MarcoDeAcceso({
  titulo,
  frase,
  enfocaElTitulo,
  asomado,
  children,
}: PropiedadesMarcoDeAcceso) {
  return (
    <SobreLaOficina>
      <Tarjeta asomado={asomado}>
        <CabeceraDeAcceso titulo={titulo} frase={frase} enfocaElTitulo={enfocaElTitulo} />
        <div className="flex flex-col gap-4 justo:gap-3">{children}</div>
      </Tarjeta>
    </SobreLaOficina>
  );
}
