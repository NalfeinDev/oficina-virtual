import { useSyncExternalStore } from 'react';

export function useConsultaDeMedios(consulta: string): boolean {
  return useSyncExternalStore(
    (alCambiar) => {
      const medios = matchMedia(consulta);
      medios.addEventListener('change', alCambiar);
      return () => medios.removeEventListener('change', alCambiar);
    },
    () => matchMedia(consulta).matches,
  );
}
