import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { z } from 'zod';

import { useAbrirAlta } from '../acceso.consultas';
import { useSecretoDelEnlace } from '../useSecretoDelEnlace';

const esquemaMarcha = z.object({ alta: z.enum(['sinEmpezar', 'enMarcha', 'terminada']) });

type Marcha = z.infer<typeof esquemaMarcha>['alta'];

export function useEnlaceDeAlta() {
  const { state } = useLocation();
  const navegar = useNavigate();
  const { secreto, estaEnLaBarra } = useSecretoDelEnlace('/alta');
  const { data: cuenta, error, isFetching, refetch } = useAbrirAlta(secreto);
  const marcha: Marcha = esquemaMarcha.safeParse(state).data?.alta ?? 'sinEmpezar';
  const estaAbierta = cuenta !== undefined;

  useEffect(() => {
    if (estaAbierta) void navegar('/alta', { replace: true, state: { alta: 'enMarcha' } });
  }, [estaAbierta, navegar]);

  return {
    cuenta,
    marcha,
    error,
    estaAbriendo: estaEnLaBarra || isFetching,
    reintentar: () => void refetch(),
    apuntarQueHaTerminado: () =>
      void navegar('/alta', { replace: true, state: { alta: 'terminada' } }),
  };
}
