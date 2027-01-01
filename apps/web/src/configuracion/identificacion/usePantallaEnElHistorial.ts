import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { z } from 'zod';

const esquemaEstado = z.looseObject({ identificandose: z.string().optional() });

export function usePantallaEnElHistorial(alCerrar: (seHaIdentificado: boolean) => void) {
  const direccion = useLocation();
  const irA = useNavigate();
  const [visita] = useState(() => crypto.randomUUID());
  const estado = esquemaEstado.safeParse(direccion.state).data;
  const estaPuesta = estado?.identificandose === visita;
  const momento = useRef<'sinPoner' | 'poniendo' | 'puesta' | 'quitando'>('sinPoner');
  const resultado = useRef(false);

  const seguirElHistorial = useEffectEvent((loEsta: boolean) => {
    if (loEsta) {
      momento.current = 'puesta';
    } else if (momento.current === 'sinPoner') {
      momento.current = 'poniendo';
      void irA(direccion, { state: { ...estado, identificandose: visita } });
    } else if (momento.current !== 'poniendo') {
      alCerrar(resultado.current);
    }
  });
  useEffect(() => seguirElHistorial(estaPuesta), [estaPuesta]);

  return (seHaIdentificado: boolean) => {
    if (momento.current !== 'puesta') return;
    momento.current = 'quitando';
    resultado.current = seHaIdentificado;
    void irA(-1);
  };
}
