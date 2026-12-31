import { type CSSProperties, useEffect, useRef, useState } from 'react';

import { usePrefiereMenosMovimiento } from '../../../compartido/movimiento/usePrefiereMenosMovimiento';
import { GESTO } from './gesto';

export function useGestoDeKiro(debeTaparse: boolean) {
  const prefiereMenosMovimiento = usePrefiereMenosMovimiento();
  const gesto = useRef<HTMLDivElement>(null);
  const [estaTapado, setEstaTapado] = useState(debeTaparse);
  const { bajarEnMs, subirEnMs } = debeTaparse ? GESTO.taparse : GESTO.destaparse;
  const espera = prefiereMenosMovimiento ? 0 : bajarEnMs;

  useEffect(() => {
    if (estaTapado === debeTaparse) return undefined;
    let sigueVigente = true;
    const cambiarAlLlegarAbajo = async () => {
      const bajada = gesto.current?.getAnimations() ?? [];
      await Promise.allSettled(bajada.map(({ finished }) => finished));
      if (sigueVigente) setEstaTapado(debeTaparse);
    };
    const cambio = setTimeout(() => void cambiarAlLlegarAbajo(), espera);
    return () => {
      sigueVigente = false;
      clearTimeout(cambio);
    };
  }, [estaTapado, debeTaparse, espera]);

  if (prefiereMenosMovimiento) return { gesto, estaTapado: debeTaparse, estilo: undefined };

  const estaBajando = estaTapado !== debeTaparse;
  const estilo: CSSProperties = {
    transform: estaBajando ? GESTO.abajo : GESTO.arriba,
    transitionDuration: `${estaBajando ? bajarEnMs : subirEnMs}ms`,
    transitionTimingFunction: estaBajando ? GESTO.ritmoAlBajar : GESTO.ritmoAlSubir,
  };
  return { gesto, estaTapado, estilo };
}
