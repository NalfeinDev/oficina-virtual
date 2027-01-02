import { type ComponentProps, useId } from 'react';

import { CuadroDeMarcar } from './CuadroDeMarcar';

interface PropiedadesCasilla extends Omit<ComponentProps<'input'>, 'id' | 'type'> {
  etiqueta: string;
}

export function Casilla({ etiqueta, ...propiedades }: PropiedadesCasilla) {
  const id = useId();

  return (
    <label
      htmlFor={id}
      className="flex min-h-toque cursor-pointer items-center gap-2 text-base leading-6 md:text-balance"
    >
      <CuadroDeMarcar id={id} {...propiedades} />
      {etiqueta}
    </label>
  );
}
