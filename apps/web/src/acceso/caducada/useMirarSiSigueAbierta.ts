import { useEffect, useEffectEvent } from 'react';

import { faltaLaSesion } from '../../compartido/api/recuperar-la-sesion';
import { mirarSiSigueAbierta } from '../../funcionalidades/sesion/sesion.api';

const MS_ENTRE_MIRADAS = 60_000;

export function useMirarSiSigueAbierta(alFaltar: () => void): void {
  const mirar = useEffectEvent(async () => {
    if (document.hidden) return;
    try {
      await mirarSiSigueAbierta();
    } catch (error) {
      if (faltaLaSesion(error)) alFaltar();
    }
  });

  useEffect(() => {
    const reloj = setInterval(() => void mirar(), MS_ENTRE_MIRADAS);
    const alCambiar = () => void mirar();
    document.addEventListener('visibilitychange', alCambiar);
    return () => {
      clearInterval(reloj);
      document.removeEventListener('visibilitychange', alCambiar);
    };
  }, []);
}
