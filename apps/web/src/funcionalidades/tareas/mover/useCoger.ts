import { use, useEffect, useEffectEvent, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import type { Tarea } from '../tarea';
import { ContextoDeMover } from './ContextoDeMover';

export const LEVANTADA =
  'select-none data-cogida:-translate-y-1 data-cogida:bg-superficie data-cogida:shadow-superficie';

export function useCoger<Elemento extends HTMLElement>(tarea: Tarea) {
  const { motor, alCoger } = use(ContextoDeMover);
  const elemento = useRef<Elemento>(null);
  const [estaCogida, setEstaCogida] = useState(false);
  const coger = useEffectEvent(() => alCoger(tarea));
  const sePuedeCoger = !tarea.hechaEl;

  useEffect(() => {
    if (!motor || !elemento.current || !sePuedeCoger) return undefined;
    return motor.draggable({
      element: elemento.current,
      onGenerateDragPreview: () => {
        coger();
        flushSync(() => setEstaCogida(true));
      },
      onDrop: () => setEstaCogida(false),
    });
  }, [motor, sePuedeCoger]);

  return { ref: elemento, 'data-tarea': tarea.id, 'data-cogida': estaCogida || undefined };
}
