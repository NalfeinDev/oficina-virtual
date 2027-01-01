import type { SesionActual } from '@oficina/contratos/acceso/sesion';
import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { avisarALasDemasPestanas } from './pestanas';
import { comprobarLaSesion, pedirSesion, salir } from './sesion.api';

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

export function useGuardadoDeLaSesion() {
  const clienteDeConsultas = useQueryClient();

  return {
    comprobar: comprobarLaSesion,
    vaciar: () => clienteDeConsultas.clear(),
    cambiarDeCuenta: (actual: SesionActual) => {
      clienteDeConsultas.clear();
      clienteDeConsultas.setQueryData(consultaDeLaSesion.queryKey, actual);
    },
  };
}

export function useSalir(alSalir: () => void) {
  const clienteDeConsultas = useQueryClient();

  return useMutation({
    mutationFn: salir,
    onSuccess: () => {
      avisarALasDemasPestanas('ha-salido');
      alSalir();
      clienteDeConsultas.clear();
    },
  });
}
