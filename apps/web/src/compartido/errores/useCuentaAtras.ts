import { useEffect, useState } from 'react';

import { calcularSegundosRestantes } from './cuenta-atras';

const MS_POR_SEGUNDO = 1000;

export function useCuentaAtras(segundos: number): number {
  const [terminaEn] = useState(() => Date.now() + segundos * MS_POR_SEGUNDO);
  const [restantes, setRestantes] = useState(segundos);
  const haTerminado = restantes === 0;

  useEffect(() => {
    if (haTerminado) return undefined;
    const reloj = setInterval(
      () => setRestantes(calcularSegundosRestantes(terminaEn, Date.now())),
      MS_POR_SEGUNDO,
    );
    return () => clearInterval(reloj);
  }, [terminaEn, haTerminado]);

  return restantes;
}
