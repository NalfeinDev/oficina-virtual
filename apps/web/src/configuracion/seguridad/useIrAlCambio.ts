import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router';

import { useAsegurarIdentificacion } from '../identificacion/contexto';
import { type Cambio, CAMBIOS } from './direcciones';

export function useIrAlCambio(cambio: Cambio) {
  const asegurarIdentificacion = useAsegurarIdentificacion();
  const irA = useNavigate();

  return useMutation({
    mutationFn: asegurarIdentificacion,
    onSuccess: (seHaIdentificado) => {
      if (seHaIdentificado) void irA(CAMBIOS[cambio]);
    },
  });
}
