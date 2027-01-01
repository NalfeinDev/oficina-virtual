import { useLocation, useNavigate } from 'react-router';
import { z } from 'zod';

import { useComprobarEnlace } from '../acceso.consultas';
import { useSecretoDelEnlace } from '../useSecretoDelEnlace';

const TERMINADO = { contrasena: 'cambiada' } as const;
const esquemaTerminado = z.object({ contrasena: z.literal(TERMINADO.contrasena) });

export function useEnlaceDeRestablecer() {
  const { state } = useLocation();
  const navegar = useNavigate();
  const { secreto, estaEnLaBarra } = useSecretoDelEnlace('/restablecer');
  const { data: vale = false, error, isFetching, refetch } = useComprobarEnlace(secreto);

  return {
    secreto,
    vale,
    error,
    estaComprobando: estaEnLaBarra || isFetching,
    haTerminado: !estaEnLaBarra && esquemaTerminado.safeParse(state).success,
    reintentar: () => void refetch(),
    apuntarQueHaTerminado: () => void navegar('/restablecer', { replace: true, state: TERMINADO }),
  };
}
