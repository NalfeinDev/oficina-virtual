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
    <div className="flex flex-col">
      <label htmlFor={id} className="mb-2 text-base font-bold">
        {etiqueta}
      </label>
      {ayuda && (
        <p id={idAyuda} className="-mt-1 mb-3 text-base leading-6 text-tinta-suave">
          {ayuda}
        </p>
      )}
      <div className="relative">
        <input
          id={id}
          aria-invalid={error !== undefined}
          aria-describedby={cn(ayuda && idAyuda, error && idError) || undefined}
          className={cn(
            'min-h-control w-full scroll-mb-40 rounded-base border border-borde-campo bg-campo px-4 text-lg outline-principal transition-colors hover:bg-campo-encima focus-visible:border-principal focus-visible:outline-3 aria-invalid:border-tinta aria-invalid:inset-ring aria-invalid:inset-ring-tinta motion-reduce:transition-none',
            boton && 'pr-14',
            className,
          )}
          {...propiedades}
        />
        {boton && <div className="absolute inset-y-0 right-1 flex items-center">{boton}</div>}
      </div>
      <MensajeDelCampo id={idError} mensaje={error} />
    </div>
  );
}
