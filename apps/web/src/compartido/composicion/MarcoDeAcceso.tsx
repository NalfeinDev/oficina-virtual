import type { ReactNode } from 'react';

import { SobreLaOficina } from './SobreLaOficina';
import { Tarjeta } from './Tarjeta';
import { CabeceraDeAcceso } from './CabeceraDeAcceso';

interface PropiedadesMarcoDeAcceso {
  titulo: string;
  frase: string;
  encabezado?: ReactNode;
  enfocaElTitulo?: boolean | undefined;
  asomado?: ReactNode;
  children: ReactNode;
}

export function MarcoDeAcceso({
  titulo,
  frase,
  encabezado,
  enfocaElTitulo,
  asomado,
  children,
}: PropiedadesMarcoDeAcceso) {
  return (
    <SobreLaOficina>
      <Tarjeta asomado={asomado}>
        {encabezado}
        <CabeceraDeAcceso titulo={titulo} frase={frase} enfocaElTitulo={enfocaElTitulo} />
        <div className="flex flex-col gap-4">{children}</div>
      </Tarjeta>
    </SobreLaOficina>
  );
}
