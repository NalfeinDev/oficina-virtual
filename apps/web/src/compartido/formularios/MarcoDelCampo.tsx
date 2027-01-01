import { cn } from 'cn';
import { type ReactNode, useId } from 'react';

import { MensajeDelCampo } from './MensajeDelCampo';
import { useALaVista } from './useALaVista';

interface EnlacesDelCampo {
  id: string;
  'aria-invalid': boolean;
  'aria-describedby': string | undefined;
}

export interface TextosDelCampo {
  etiqueta: ReactNode;
  etiquetaOculta?: boolean | undefined;
  ayuda?: string | undefined;
  error?: string | undefined;
}

interface PropiedadesMarcoDelCampo extends TextosDelCampo {
  renderCampo: (enlaces: EnlacesDelCampo) => ReactNode;
}

export function MarcoDelCampo({
  etiqueta,
  etiquetaOculta = false,
  ayuda,
  error,
  renderCampo,
}: PropiedadesMarcoDelCampo) {
  const id = useId();
  const idAyuda = `${id}-ayuda`;
  const idError = `${id}-error`;

  return (
    <div {...useALaVista(error)} className="flex scroll-my-4 flex-col">
      <label
        htmlFor={id}
        className={etiquetaOculta ? 'sr-only' : 'mb-2 text-base leading-6 font-bold'}
      >
        {etiqueta}
      </label>
      {ayuda && (
        <p
          id={idAyuda}
          className="-mt-1 mb-2 text-detalle text-tinta-suave md:text-base md:leading-6"
        >
          {ayuda}
        </p>
      )}
      {renderCampo({
        id,
        'aria-invalid': error !== undefined,
        'aria-describedby': cn(ayuda && idAyuda, error && idError) || undefined,
      })}
      <MensajeDelCampo id={idError} mensaje={error} />
    </div>
  );
}
