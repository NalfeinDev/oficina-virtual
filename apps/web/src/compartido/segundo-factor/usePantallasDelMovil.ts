import { useEffect, useEffectEvent, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { z } from 'zod';

const esquemaEstado = z.looseObject({ escribiendo: z.string().optional() });

export type PantallasDelMovil = ReturnType<typeof usePantallasDelMovil>;

export function usePantallasDelMovil(alTerminar: () => void) {
  const { pathname, state } = useLocation();
  const irA = useNavigate();
  const [visita] = useState(() => crypto.randomUUID());
  const [haTerminado, setHaTerminado] = useState(false);
  const estado = esquemaEstado.safeParse(state).data;
  const estaEscribiendo = estado?.escribiendo === visita;
  const contarlo = useEffectEvent(alTerminar);

  useEffect(() => {
    if (haTerminado && !estaEscribiendo) contarlo();
  }, [haTerminado, estaEscribiendo]);

  const volver = () => {
    if (estaEscribiendo) void irA(-1);
  };

  return {
    estaEscribiendo,
    escribir: () => void irA(pathname, { state: { ...estado, escribiendo: visita } }),
    volver,
    terminar: () => {
      setHaTerminado(true);
      volver();
    },
  };
}
