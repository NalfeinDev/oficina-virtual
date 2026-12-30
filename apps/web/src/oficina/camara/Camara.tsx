import type { RefObject } from 'react';

import { type MandoDeLaCamara, useCamaraOficina } from './useCamaraOficina';

interface PropiedadesCamara {
  mando: RefObject<MandoDeLaCamara | null>;
  zonaConFoco: RefObject<HTMLElement | null>;
}

export function Camara({ mando, zonaConFoco }: PropiedadesCamara) {
  useCamaraOficina(mando, zonaConFoco);

  return null;
}
