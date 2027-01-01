import { useSyncExternalStore } from 'react';

const CONSULTA = '(max-width: 767.98px)';

export function useEsEstrecha(): boolean {
  return useSyncExternalStore(suscribirse, () => matchMedia(CONSULTA).matches);
}

function suscribirse(alCambiar: () => void): () => void {
  const ventana = matchMedia(CONSULTA);
  ventana.addEventListener('change', alCambiar);
  return () => ventana.removeEventListener('change', alCambiar);
}
