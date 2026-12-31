import { useState } from 'react';

const ANCHO_PARA_EMPEZAR_ABIERTA = 1440;
const PIXELES_QUE_OCUPA = 304;

export function useListaPlegable() {
  const [estaAbierta, setEstaAbierta] = useState(
    () => window.innerWidth >= ANCHO_PARA_EMPEZAR_ABIERTA,
  );

  return {
    estaAbierta,
    abrirOPlegar: () => setEstaAbierta((estaba) => !estaba),
    pixelesOcupados: estaAbierta ? PIXELES_QUE_OCUPA : 0,
  };
}
