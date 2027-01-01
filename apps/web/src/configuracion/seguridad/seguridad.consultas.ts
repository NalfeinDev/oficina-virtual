import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  cerrarLasDemas,
  cerrarSesion,
  olvidarDispositivo,
  pedirDispositivos,
  pedirSesiones,
} from './seguridad.api';

const clavesSeguridad = {
  sesiones: (pagina: number) => ['seguridad', 'sesiones', pagina] as const,
  dispositivos: (pagina: number) => ['seguridad', 'dispositivos', pagina] as const,
};

export function useSesionesAbiertas(pagina: number) {
  return useQuery({
    queryKey: clavesSeguridad.sesiones(pagina),
    queryFn: ({ signal }) => pedirSesiones(pagina, signal),
    placeholderData: keepPreviousData,
  });
}

export function useDispositivosDeConfianza(pagina: number) {
  return useQuery({
    queryKey: clavesSeguridad.dispositivos(pagina),
    queryFn: ({ signal }) => pedirDispositivos(pagina, signal),
    placeholderData: keepPreviousData,
  });
}

export function useCerrarSesiones() {
  const ponerAlDia = usePonerAlDia();

  return useMutation({
    mutationFn: (id: string | undefined) => (id ? cerrarSesion(id) : cerrarLasDemas()),
    onSettled: ponerAlDia,
  });
}

export function useOlvidarDispositivo() {
  const ponerAlDia = usePonerAlDia();

  return useMutation({ mutationFn: olvidarDispositivo, onSettled: ponerAlDia });
}

export function usePonerAlDia() {
  const clienteDeConsultas = useQueryClient();
  return () => clienteDeConsultas.invalidateQueries();
}
