import { useMutation, useQueryClient } from '@tanstack/react-query';

import { tieneCodigo } from '../../compartido/api/error-de-api';
import { identificarse } from './identificacion.api';

export function useIdentificarse() {
  const clienteDeConsultas = useQueryClient();

  return useMutation({
    mutationFn: identificarse,
    gcTime: 0,
    onError: (error) => {
      if (tieneCodigo(error, 'SIN_SESION')) void clienteDeConsultas.invalidateQueries();
    },
  });
}
