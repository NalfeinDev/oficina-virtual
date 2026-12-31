import { cn } from 'cn';
import { type ComponentProps, type ReactNode, useId } from 'react';

import { MensajeDelCampo } from './MensajeDelCampo';

export interface PropiedadesCampo extends Omit<ComponentProps<'input'>, 'id'> {
  etiqueta: string;
  ayuda?: string;
  error?: string | undefined;
  boton?: ReactNode;
}

export function Campo({
  etiqueta,
  ayuda,
  error,
  boton,
  className,
  ...propiedades
}: PropiedadesCampo) {
  const id = useId();
  const idAyuda = `${id}-ayuda`;
  const idError = `${id}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-bold">
        {etiqueta}
      </label>
      {ayuda && (
        <p id={idAyuda} className="text-sm leading-5 text-tinta-suave">
          {ayuda}
        </p>
      )}
      <div className="relative">
        <input
          id={id}
          aria-invalid={error !== undefined}
          aria-describedby={cn(ayuda && idAyuda, error && idError) || undefined}
          className={cn(
            'min-h-toque w-full rounded-control border border-tinta-suave bg-superficie px-3 text-base outline-tinta focus-visible:outline-3 aria-invalid:border-2 aria-invalid:border-tinta',
            boton && 'pr-12',
            className,
          )}
          {...propiedades}
        />
        {boton && <div className="absolute inset-y-0 right-0 flex items-center">{boton}</div>}
      </div>
      <MensajeDelCampo id={idError} mensaje={error} />
    </div>
  );
}
