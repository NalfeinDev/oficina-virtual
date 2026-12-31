import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { z } from 'zod';

import { useAbrirAlta } from '../acceso.consultas';

const esquemaMarcha = z.object({ alta: z.enum(['sinEmpezar', 'enMarcha', 'terminada']) });

type Marcha = z.infer<typeof esquemaMarcha>['alta'];

export function useEnlaceDeAlta() {
  const { hash, state } = useLocation();
  const navegar = useNavigate();
  const [secreto, setSecreto] = useState('');
  const { data: cuenta, error, isFetching, refetch } = useAbrirAlta(secreto);
  const marcha: Marcha = esquemaMarcha.safeParse(state).data?.alta ?? 'sinEmpezar';
  const estaAbierta = cuenta !== undefined;
  const secretoDeLaBarra = hash.slice(1);

  if (secretoDeLaBarra && secretoDeLaBarra !== secreto) setSecreto(secretoDeLaBarra);

  useEffect(() => {
    if (hash) void navegar('/alta', { replace: true });
  }, [hash, navegar]);

  useEffect(() => {
    if (estaAbierta) void navegar('/alta', { replace: true, state: { alta: 'enMarcha' } });
  }, [estaAbierta, navegar]);

  return {
    cuenta,
    marcha,
    error,
    estaAbriendo: hash !== '' || isFetching,
    reintentar: () => void refetch(),
    apuntarQueHaTerminado: () =>
      void navegar('/alta', { replace: true, state: { alta: 'terminada' } }),
  };
}
