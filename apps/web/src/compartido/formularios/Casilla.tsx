import { Check } from 'lucide-react';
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
      <label
        htmlFor={id}
        className="flex min-h-toque cursor-pointer items-center gap-3 text-base leading-6 text-balance"
      >
        <span className="relative flex size-6 shrink-0">
          <input
            id={id}
            type="checkbox"
            aria-invalid={error !== undefined}
            aria-describedby={error && idError}
            className="peer size-full cursor-pointer appearance-none rounded-lg border-2 border-borde-campo bg-campo outline-principal transition-colors checked:border-principal checked:bg-principal focus-visible:outline-3 focus-visible:outline-offset-2 aria-invalid:border-tinta motion-reduce:transition-none"
            {...propiedades}
          />
          <Check
            aria-hidden
            strokeWidth={3}
            className="pointer-events-none absolute inset-0 m-auto hidden size-4 text-superficie peer-checked:block"
          />
        </span>
        {etiqueta}
      </label>
      <MensajeDelCampo id={idError} mensaje={error} />
    </div>
  );
}
