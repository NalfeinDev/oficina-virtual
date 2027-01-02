import { use, useEffect, useEffectEvent, useRef, useState } from 'react';

import { ContextoDelPanel } from '../ContextoDelPanel';
import { ContextoDeMover } from './ContextoDeMover';

export const ILUMINADO =
  'data-pasado:group-data-arrastrando/mover:opacity-40 data-encima:bg-principal-suave data-encima:text-tinta data-encima:outline-3 data-encima:-outline-offset-3 data-encima:outline-principal';

export function useCaer<Elemento extends HTMLElement>(dia: string) {
  const { motor, puedeCaerEn, alSoltarEn } = use(ContextoDeMover);
  const { hoy } = use(ContextoDelPanel);
  const elemento = useRef<Elemento>(null);
  const [estaEncima, setEstaEncima] = useState(false);
  const puedeCaer = useEffectEvent(() => puedeCaerEn(dia));
  const soltar = useEffectEvent(() => alSoltarEn(dia));

  useEffect(() => {
    if (!motor || !elemento.current) return undefined;
    return motor.dropTargetForElements({
      element: elemento.current,
      canDrop: () => puedeCaer(),
      onDragEnter: () => setEstaEncima(true),
      onDragLeave: () => setEstaEncima(false),
      onDrop: () => {
        setEstaEncima(false);
        soltar();
      },
    });
  }, [motor]);

  return {
    ref: elemento,
    'data-dia': dia,
    'data-pasado': dia < hoy || undefined,
    'data-encima': estaEncima || undefined,
  };
}
