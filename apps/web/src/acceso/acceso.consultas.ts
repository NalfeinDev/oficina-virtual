import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { avisarALasDemasPestanas } from '../funcionalidades/sesion/pestanas';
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
  const empezarDentro = useEmpezarDentro();

  return useMutation({
    mutationFn: enviarContrasena,
    gcTime: 0,
    onSuccess: ({ siguiente }) => {
      if (siguiente === 'oficina') empezarDentro();
    },
  });
}

export function useEnviarCodigo() {
  const empezarDentro = useEmpezarDentro();

  return useMutation({ mutationFn: enviarCodigo, gcTime: 0, onSuccess: empezarDentro });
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
  const empezarDentro = useEmpezarDentro();

  return useMutation({ mutationFn: enviarPrimerCodigo, gcTime: 0, onSuccess: empezarDentro });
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

function useEmpezarDentro() {
  const vaciarLoGuardado = useVaciarLoGuardado();
  return () => {
    vaciarLoGuardado();
    avisarALasDemasPestanas('ha-entrado');
  };
}

function useVaciarLoGuardado() {
  const clienteDeConsultas = useQueryClient();
  return () => clienteDeConsultas.removeQueries({ type: 'inactive' });
}
