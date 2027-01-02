import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';

import { usePonerAlDia } from '../usePonerAlDia';
import { cumplir, pedirAcceso, pedirAccesos } from './accesos.api';

const clavesAccesos = {
  lista: (pagina: number) => ['accesos', 'lista', pagina] as const,
  uno: (id: string) => ['accesos', 'uno', id] as const,
};

export function useAccesos(pagina: number) {
  return useQuery({
    queryKey: clavesAccesos.lista(pagina),
    queryFn: ({ signal }) => pedirAccesos(pagina, signal),
    placeholderData: keepPreviousData,
  });
}

export function useAcceso(id: string) {
  return useQuery({
    queryKey: clavesAccesos.uno(id),
    queryFn: ({ signal }) => pedirAcceso(id, signal),
  });
}

export function useCumplir() {
  const ponerAlDia = usePonerAlDia();

  return useMutation({ mutationFn: cumplir, onSettled: ponerAlDia });
}
