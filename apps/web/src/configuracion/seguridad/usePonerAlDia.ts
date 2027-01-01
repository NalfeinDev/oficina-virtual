import { useQueryClient } from '@tanstack/react-query';

export function usePonerAlDia() {
  const clienteDeConsultas = useQueryClient();
  return () => clienteDeConsultas.invalidateQueries();
}
