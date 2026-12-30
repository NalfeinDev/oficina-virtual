import { cn } from 'cn';
import { useState } from 'react';

import type { Fallo } from '../compartido/errores/fallos';
import { PantallaDeError } from '../compartido/errores/PantallaDeError';
import { hayWebGL } from './escena/hay-webgl';

interface PropiedadesOficinaSin3D {
  hayPanel: boolean;
  estaLaListaAbierta: boolean;
  alReintentar: () => void;
}

export function OficinaSin3D({
  hayPanel,
  estaLaListaAbierta,
  alReintentar,
}: PropiedadesOficinaSin3D) {
  const [fallo] = useState<Fallo>(() => (hayWebGL() ? 'vistaDetenida' : 'sinWebGL'));

  return (
    <div
      className={cn(
        'h-full',
        estaLaListaAbierta && 'lateral:pl-72',
        hayPanel && 'max-lateral:pb-alto-panel lateral:pr-ancho-panel',
      )}
    >
      <div className="grid h-full place-items-center-safe overflow-y-auto px-margen pt-20 pb-margen">
        <div className="rounded-superficie bg-superficie shadow-superficie">
          <PantallaDeError fallo={fallo} alPulsar={alReintentar} />
        </div>
      </div>
    </div>
  );
}
