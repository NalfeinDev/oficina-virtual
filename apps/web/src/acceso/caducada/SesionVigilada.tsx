import type { SesionActual } from '@oficina/contratos/acceso/sesion';
import type { ReactNode } from 'react';

import { TarjetaDeSesionCaducada } from './TarjetaDeSesionCaducada';
import { useVigilarLaSesion } from './useVigilarLaSesion';

interface PropiedadesSesionVigilada {
  sesion: SesionActual;
  children: ReactNode;
}

export function SesionVigilada({ sesion: { correo }, children }: PropiedadesSesionVigilada) {
  const { haCaducado, seguir, irseComoOtraPersona } = useVigilarLaSesion(correo);

  return (
    <>
      {children}
      {haCaducado && (
        <TarjetaDeSesionCaducada
          correo={correo}
          alEntrar={seguir}
          alNoSerElla={irseComoOtraPersona}
        />
      )}
    </>
  );
}
