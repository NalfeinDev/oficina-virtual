import { useSyncExternalStore } from 'react';

const PX_DE_UN_TECLADO = 120;

export function useAltoDelTeclado(): number {
  return useSyncExternalStore(suscribirse, medir);
}

function medir(): number {
  const visible = window.visualViewport;
  if (!visible || visible.scale !== 1) return 0;
  const tapado = document.documentElement.clientHeight - visible.height - visible.offsetTop;
  return tapado < PX_DE_UN_TECLADO ? 0 : Math.round(tapado);
}

function suscribirse(alCambiar: () => void): () => void {
  const visible = window.visualViewport;
  visible?.addEventListener('resize', alCambiar);
  visible?.addEventListener('scroll', alCambiar);
  return () => {
    visible?.removeEventListener('resize', alCambiar);
    visible?.removeEventListener('scroll', alCambiar);
  };
}
