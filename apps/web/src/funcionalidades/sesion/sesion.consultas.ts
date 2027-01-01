import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { pedirSesion, salir } from './sesion.api';

const clavesSesion = {
  actual: ['sesion', 'actual'] as const,
};

export function useSesion() {
  return useQuery({
    queryKey: clavesSesion.actual,
    queryFn: ({ signal }) => pedirSesion(signal),
  });
}

export function useSalir(alSalir: () => void) {
  const clienteDeConsultas = useQueryClient();

  return useMutation({
    mutationFn: salir,
    onSuccess: () => {
      alSalir();
      clienteDeConsultas.clear();
    },
  });
}
