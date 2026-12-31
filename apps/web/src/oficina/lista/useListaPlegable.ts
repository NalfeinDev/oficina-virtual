import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';

const ANCHO_PARA_EMPEZAR_ABIERTA = 1440;
const PIXELES_QUE_OCUPA = 304;

export function useListaPlegable() {
  const [estaAbierta, setEstaAbierta] = useState(
    () => window.innerWidth >= ANCHO_PARA_EMPEZAR_ABIERTA,
  );

  const primerEnlace = useRef<HTMLAnchorElement>(null);

  const abrirEIrAlPrimero = () => {
    flushSync(() => setEstaAbierta(true));
    primerEnlace.current?.focus({ focusVisible: true });
  };

  return {
    estaAbierta,
    primerEnlace,
    abrirEIrAlPrimero,
    abrirOPlegar: () => setEstaAbierta((estaba) => !estaba),
    pixelesOcupados: estaAbierta ? PIXELES_QUE_OCUPA : 0,
  };
}
