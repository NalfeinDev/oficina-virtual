import { useQuery } from '@tanstack/react-query';

import { pedirSesion } from './sesion.api';

const clavesSesion = {
  actual: ['sesion', 'actual'] as const,
};

export function useSesion() {
  return useQuery({
    queryKey: clavesSesion.actual,
    queryFn: ({ signal }) => pedirSesion(signal),
  });
}
