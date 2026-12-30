import type { RefObject } from 'react';

import { type MandoDeLaCamara, useCamaraOficina } from './useCamaraOficina';

export function Camara({ mando }: { mando: RefObject<MandoDeLaCamara | null> }) {
  useCamaraOficina(mando);

  return null;
}
