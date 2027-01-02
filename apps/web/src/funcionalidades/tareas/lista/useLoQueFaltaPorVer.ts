import { type RefObject, useEffect, useState } from 'react';

const PX_DE_MARGEN = 1;

export function useLoQueFaltaPorVer(lista: RefObject<HTMLElement | null>) {
  const [falta, setFalta] = useState({ hayArriba: false, hayAbajo: false });

  useEffect(() => {
    const caja = lista.current;
    if (!caja) return undefined;
    const mirar = () =>
      setFalta({
        hayArriba: caja.scrollTop > PX_DE_MARGEN,
        hayAbajo: caja.scrollHeight - caja.clientHeight - caja.scrollTop > PX_DE_MARGEN,
      });
    const observador = new ResizeObserver(mirar);
    observador.observe(caja);
    for (const contenido of caja.children) observador.observe(contenido);
    caja.addEventListener('scroll', mirar, { passive: true });
    return () => {
      observador.disconnect();
      caja.removeEventListener('scroll', mirar);
    };
  }, [lista]);

  return falta;
}
