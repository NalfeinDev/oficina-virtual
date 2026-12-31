import { useSyncExternalStore } from 'react';

const CONSULTA = '(prefers-reduced-motion: reduce)';

export function usePrefiereMenosMovimiento(): boolean {
  return useSyncExternalStore(suscribirse, () => matchMedia(CONSULTA).matches);
}

function suscribirse(alCambiar: () => void): () => void {
  const preferencia = matchMedia(CONSULTA);
  preferencia.addEventListener('change', alCambiar);
  return () => preferencia.removeEventListener('change', alCambiar);
}
