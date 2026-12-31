import { cn } from 'cn';
import { useState } from 'react';

import type { Fallo } from '../compartido/errores/fallos';
import { PantallaEnLaOficina } from '../compartido/errores/PantallaEnLaOficina';
import { hayWebGL } from './escena/hay-webgl';

interface PropiedadesOficinaSin3D {
  hayPanel: boolean;
  estaLaListaAbierta: boolean;
  alReintentar: () => void;
  alVerLosDepartamentos: () => void;
}

export function OficinaSin3D({
  hayPanel,
  estaLaListaAbierta,
  alReintentar,
  alVerLosDepartamentos,
}: PropiedadesOficinaSin3D) {
  const [fallo] = useState<Fallo>(() => (hayWebGL() ? 'vistaDetenida' : 'sinWebGL'));
  const alPulsar = fallo === 'sinWebGL' ? alVerLosDepartamentos : alReintentar;

  return (
    <div
      className={cn(
        'h-full',
        estaLaListaAbierta && 'lateral:pl-76',
        hayPanel && 'max-lateral:pb-alto-panel lateral:pr-ancho-panel',
      )}
    >
      <div className="h-full px-margen pt-20 pb-margen">
        <PantallaEnLaOficina fallo={fallo} alPulsar={alPulsar} />
      </div>
    </div>
  );
}
