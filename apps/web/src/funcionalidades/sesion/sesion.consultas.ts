import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { pedirSesion, salir } from './sesion.api';

const clavesSesion = {
  actual: ['sesion', 'actual'] as const,
};

const consultaDeLaSesion = queryOptions({
  queryKey: clavesSesion.actual,
  queryFn: ({ signal }) => pedirSesion(signal),
});

export function useSesion() {
  return useQuery(consultaDeLaSesion);
}

export function useVolverAPedirLaSesion() {
  const clienteDeConsultas = useQueryClient();
  return () => clienteDeConsultas.fetchQuery(consultaDeLaSesion);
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
