import { type KeyboardEvent, useLayoutEffect, useRef } from 'react';

import { leerDiaDeLaSemana, sumarDias, sumarMeses } from '../../../compartido/fechas/dias';

const ULTIMO_DE_LA_SEMANA = 6;

const DESTINOS: Record<string, (dia: string) => string> = {
  ArrowLeft: (dia) => sumarDias(dia, -1),
  ArrowRight: (dia) => sumarDias(dia, 1),
  ArrowUp: (dia) => sumarDias(dia, -7),
  ArrowDown: (dia) => sumarDias(dia, 7),
  Home: (dia) => sumarDias(dia, -leerDiaDeLaSemana(dia)),
  End: (dia) => sumarDias(dia, ULTIMO_DE_LA_SEMANA - leerDiaDeLaSemana(dia)),
  PageUp: (dia) => sumarMeses(dia, -1),
  PageDown: (dia) => sumarMeses(dia, 1),
};

export function useTeclasDelMes(elegido: string, alElegir: (dia: string) => void) {
  const tabla = useRef<HTMLTableElement>(null);
  const destinoDelTeclado = useRef<string>(undefined);

  useLayoutEffect(() => {
    if (destinoDelTeclado.current !== elegido) return;
    destinoDelTeclado.current = undefined;
    tabla.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus();
  }, [elegido]);

  return {
    ref: tabla,
    onKeyDown: (evento: KeyboardEvent) => {
      const destino = DESTINOS[evento.key]?.(elegido);
      if (!destino) return;
      evento.preventDefault();
      if (destino === elegido) return;
      destinoDelTeclado.current = destino;
      alElegir(destino);
    },
  };
}
