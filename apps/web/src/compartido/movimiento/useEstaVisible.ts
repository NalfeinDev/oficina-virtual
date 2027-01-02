import { useSyncExternalStore } from 'react';

export function useEstaVisible(): boolean {
  return useSyncExternalStore(suscribirse, () => !document.hidden);
}

function suscribirse(alCambiar: () => void): () => void {
  document.addEventListener('visibilitychange', alCambiar);
  return () => document.removeEventListener('visibilitychange', alCambiar);
}
