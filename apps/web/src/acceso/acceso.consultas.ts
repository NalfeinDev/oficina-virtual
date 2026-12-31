import { useMutation, useQueryClient } from '@tanstack/react-query';

import { enviarCodigo, enviarContrasena } from './acceso.api';

export function useEnviarContrasena() {
  const vaciarLoGuardado = useVaciarLoGuardado();

  return useMutation({
    mutationFn: enviarContrasena,
    gcTime: 0,
    onSuccess: ({ siguiente }) => {
      if (siguiente === 'oficina') vaciarLoGuardado();
    },
  });
}

export function useEnviarCodigo() {
  const vaciarLoGuardado = useVaciarLoGuardado();

  return useMutation({ mutationFn: enviarCodigo, gcTime: 0, onSuccess: vaciarLoGuardado });
}

function useVaciarLoGuardado() {
  const clienteDeConsultas = useQueryClient();
  return () => clienteDeConsultas.removeQueries();
}
