import { useRef, useState } from 'react';

import { leerColoresDelTema } from './configuracion/colores';

export function useOficinaEn3D() {
  const [colores] = useState(leerColoresDelTema);
  const contenedorDeRotulos = useRef<HTMLDivElement>(null);
  const zonaConFoco = useRef<HTMLDivElement>(null);

  return { colores, contenedorDeRotulos, zonaConFoco };
}
