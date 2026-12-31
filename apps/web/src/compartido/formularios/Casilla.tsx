import { type ComponentProps, useId } from 'react';

import { MensajeDelCampo } from './MensajeDelCampo';

interface PropiedadesCasilla extends Omit<ComponentProps<'input'>, 'id' | 'type'> {
  etiqueta: string;
  error?: string | undefined;
}

export function Casilla({ etiqueta, error, ...propiedades }: PropiedadesCasilla) {
  const id = useId();
  const idError = `${id}-error`;

  return (
    <div>
      <label htmlFor={id} className="flex min-h-toque cursor-pointer items-center gap-3 text-base">
        <input
          id={id}
          type="checkbox"
          aria-invalid={error !== undefined}
          aria-describedby={error && idError}
          className="size-6 shrink-0 accent-principal outline-principal focus-visible:outline-3 focus-visible:outline-offset-2"
          {...propiedades}
        />
        {etiqueta}
      </label>
      <MensajeDelCampo id={idError} mensaje={error} />
    </div>
  );
}
