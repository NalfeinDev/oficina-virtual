import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  abrirAlta,
  comprobarEnlace,
  enviarCodigo,
  enviarContrasena,
  enviarContrasenaNueva,
  enviarPrimerCodigo,
  pedirOtraContrasena,
  restablecerContrasena,
} from './acceso.api';

const clavesAcceso = {
  alta: (secreto: string) => ['acceso', 'alta', secreto] as const,
  enlace: (secreto: string) => ['acceso', 'enlace', secreto] as const,
};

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

export function useAbrirAlta(secreto: string) {
  return useQuery({
    queryKey: clavesAcceso.alta(secreto),
    queryFn: ({ signal }) => abrirAlta({ secreto }, signal),
    enabled: secreto !== '',
    staleTime: Infinity,
    gcTime: 0,
  });
}

export function useElegirContrasena() {
  return useMutation({ mutationFn: enviarContrasenaNueva, gcTime: 0 });
}

export function useTerminarAlta() {
  const vaciarLoGuardado = useVaciarLoGuardado();

  return useMutation({ mutationFn: enviarPrimerCodigo, gcTime: 0, onSuccess: vaciarLoGuardado });
}

export function usePedirOtraContrasena() {
  return useMutation({ mutationFn: pedirOtraContrasena, gcTime: 0 });
}

export function useComprobarEnlace(secreto: string) {
  return useQuery({
    queryKey: clavesAcceso.enlace(secreto),
    queryFn: async ({ signal }) => {
      await comprobarEnlace({ secreto }, signal);
      return true;
    },
    enabled: secreto !== '',
    staleTime: Infinity,
    gcTime: 0,
  });
}

export function useRestablecer() {
  const vaciarLoGuardado = useVaciarLoGuardado();

  return useMutation({
    mutationFn: restablecerContrasena,
    gcTime: 0,
    onSuccess: vaciarLoGuardado,
  });
}

function useVaciarLoGuardado() {
  const clienteDeConsultas = useQueryClient();
  return () => clienteDeConsultas.removeQueries({ type: 'inactive' });
}
