import { useQuery } from '@tanstack/react-query';

import { pedirEstadoServicio } from './servicio.api';

const clavesServicio = {
  estado: ['servicio', 'estado'] as const,
};

export function useEstadoServicio() {
  return useQuery({
    queryKey: clavesServicio.estado,
    queryFn: ({ signal }) => pedirEstadoServicio(signal),
  });
}
