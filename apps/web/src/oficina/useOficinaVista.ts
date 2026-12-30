import { useRef, useState } from 'react';

import type { MandoDeLaCamara } from './camara/useCamaraOficina';
import { leerColoresDelTema } from './configuracion/colores';

export function useOficinaVista() {
  const [colores] = useState(leerColoresDelTema);
  const contenedorDeRotulos = useRef<HTMLDivElement>(null);
  const zonaConFoco = useRef<HTMLDivElement>(null);
  const mandoDeLaCamara = useRef<MandoDeLaCamara>(null);

  return {
    colores,
    contenedorDeRotulos,
    mandoDeLaCamara,
    zonaConFoco,
    verTodaLaOficina: () => mandoDeLaCamara.current?.verTodo(),
  };
}
