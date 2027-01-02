import { type TouchEvent, useRef } from 'react';

const PX_PARA_DESLIZAR = 48;

export function useDeslizar(alDeslizar: (sentido: 1 | -1) => void) {
  const inicio = useRef<{ x: number; y: number }>(undefined);

  return {
    onTouchStart: ({ touches }: TouchEvent) => {
      const dedo = touches[0];
      inicio.current =
        dedo && touches.length === 1 ? { x: dedo.clientX, y: dedo.clientY } : undefined;
    },
    onTouchEnd: ({ changedTouches }: TouchEvent) => {
      const dedo = changedTouches[0];
      if (!inicio.current || !dedo) return;
      const ancho = dedo.clientX - inicio.current.x;
      const alto = dedo.clientY - inicio.current.y;
      inicio.current = undefined;
      if (Math.abs(ancho) < PX_PARA_DESLIZAR || Math.abs(ancho) < Math.abs(alto)) return;
      alDeslizar(ancho < 0 ? 1 : -1);
    },
  };
}
