import { use, useEffect, useEffectEvent, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import type { Tarea } from '../tarea';
import { ContextoDeMover } from './ContextoDeMover';

export const LEVANTADA =
  'select-none data-[cogida=levantada]:-translate-y-1 data-[cogida=levantada]:bg-superficie data-[cogida=levantada]:shadow-superficie data-[cogida=hueco]:animate-none data-[cogida=hueco]:bg-transparent! data-[cogida=hueco]:outline-2 data-[cogida=hueco]:-outline-offset-2 data-[cogida=hueco]:outline-borde-campo/60 data-[cogida=hueco]:outline-dashed data-[cogida=hueco]:*:invisible';
const MS_DE_LA_VIBRACION = 20;

export function useCoger<Elemento extends HTMLElement>(tarea: Tarea) {
  const { motor, alCoger } = use(ContextoDeMover);
  const elemento = useRef<Elemento>(null);
  const [cogida, setCogida] = useState<'levantada' | 'hueco'>();
  const coger = useEffectEvent(() => alCoger(tarea));
  const sePuedeCoger = !tarea.hechaEl;

  useEffect(() => {
    if (!motor || !elemento.current || !sePuedeCoger) return undefined;
    return motor.draggable({
      element: elemento.current,
      onGenerateDragPreview: () => {
        coger();
        flushSync(() => setCogida('levantada'));
      },
      onDragStart: () => {
        setCogida('hueco');
        if ('vibrate' in navigator) navigator.vibrate(MS_DE_LA_VIBRACION);
      },
      onDrop: () => setCogida(undefined),
    });
  }, [motor, sePuedeCoger]);

  return { ref: elemento, 'data-tarea': tarea.id, 'data-cogida': cogida };
}
