import { type RefObject, useEffect, useState } from 'react';

const LINEAS_SIN_MEDIR = 4;
const PX_DEL_NUMERO = 46;
const PX_DE_UNA_LINEA = 20;
const PX_ENTRE_LINEAS = 4;

export function useLineasPorCasilla(
  cuerpo: RefObject<HTMLElement | null>,
  semanas: number,
): number {
  const [alto, setAlto] = useState(0);

  useEffect(() => {
    if (!cuerpo.current) return undefined;
    const observador = new ResizeObserver(([medida]) => setAlto(medida?.contentRect.height ?? 0));
    observador.observe(cuerpo.current);
    return () => observador.disconnect();
  }, [cuerpo]);

  return contarLineas(alto / semanas);
}

export function contarLineas(altoDeLaCasilla: number): number {
  if (altoDeLaCasilla === 0) return LINEAS_SIN_MEDIR;
  const libre = altoDeLaCasilla - PX_DEL_NUMERO + PX_ENTRE_LINEAS;
  return Math.max(1, Math.floor(libre / PX_DE_UNA_LINEA));
}
