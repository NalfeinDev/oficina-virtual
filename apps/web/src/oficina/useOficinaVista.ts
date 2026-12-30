import { useRef, useState } from 'react';

import { leerColoresDelTema } from './configuracion/colores';
import { useListaPlegable } from './lista/useListaPlegable';

export function useOficinaVista() {
  const [colores] = useState(leerColoresDelTema);
  const contenedorDeRotulos = useRef<HTMLDivElement>(null);
  const zonaConFoco = useRef<HTMLDivElement>(null);

  const lista = useListaPlegable();

  return { lista, colores, contenedorDeRotulos, zonaConFoco };
}
