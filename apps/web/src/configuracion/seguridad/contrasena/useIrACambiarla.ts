import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router';

import { useAsegurarIdentificacion } from '../../identificacion/contexto';
import { CAMBIAR_LA_CONTRASENA } from './direcciones';

export function useIrACambiarla() {
  const asegurarIdentificacion = useAsegurarIdentificacion();
  const irA = useNavigate();

  return useMutation({
    mutationFn: asegurarIdentificacion,
    onSuccess: (seHaIdentificado) => {
      if (seHaIdentificado) void irA(CAMBIAR_LA_CONTRASENA);
    },
  });
}
