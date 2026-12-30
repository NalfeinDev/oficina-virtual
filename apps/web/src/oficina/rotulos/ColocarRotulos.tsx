import type { RefObject } from 'react';

import { useColocacionDeRotulos } from './useColocacionDeRotulos';

export function ColocarRotulos({ contenedor }: { contenedor: RefObject<HTMLElement | null> }) {
  useColocacionDeRotulos(contenedor);

  return null;
}
