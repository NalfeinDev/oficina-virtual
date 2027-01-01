import { cn } from 'cn';
import type { ComponentProps, ReactNode } from 'react';

import { MarcoDelCampo, type TextosDelCampo } from './MarcoDelCampo';

const COMO_LOS_DEMAS_AL_AUTORRELLENAR =
  'autofill:inset-shadow-[0_0_0_100vmax_var(--color-campo)] autofill:caret-tinta autofill:filter-none autofill:[-webkit-text-fill-color:var(--color-tinta)] hover:autofill:inset-shadow-[0_0_0_100vmax_var(--color-campo-encima)]';

export interface PropiedadesCampo extends Omit<ComponentProps<'input'>, 'id'>, TextosDelCampo {
  boton?: ReactNode;
}

export function Campo({
  etiqueta,
  etiquetaOculta,
  ayuda,
  error,
  boton,
  className,
  ...propiedades
}: PropiedadesCampo) {
  return (
    <MarcoDelCampo
      etiqueta={etiqueta}
      etiquetaOculta={etiquetaOculta}
      ayuda={ayuda}
      error={error}
      renderCampo={(enlaces) => (
        <div className="relative">
          <input
            {...enlaces}
            className={cn(
              'min-h-control w-full rounded-base border border-borde-campo bg-campo px-4 text-lg outline-principal transition-colors hover:bg-campo-encima focus-visible:border-principal focus-visible:outline-3 focus-visible:-outline-offset-3 md:scroll-mb-40 md:focus-visible:outline-offset-0 aria-invalid:border-peligro aria-invalid:inset-ring aria-invalid:inset-ring-peligro motion-reduce:transition-none',
              COMO_LOS_DEMAS_AL_AUTORRELLENAR,
              boton && 'pr-14',
              className,
            )}
            {...propiedades}
          />
          {boton && <div className="absolute inset-y-0 right-1 flex items-center">{boton}</div>}
        </div>
      )}
    />
  );
}
