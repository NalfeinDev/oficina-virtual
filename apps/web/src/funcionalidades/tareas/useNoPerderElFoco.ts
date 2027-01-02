import { type FocusEvent, useEffect, useRef } from 'react';

export function useNoPerderElFoco() {
  const contenedor = useRef<HTMLDivElement>(null);
  const ultimoConFoco = useRef<Element>(null);

  useEffect(() => {
    if (!ultimoConFoco.current || ultimoConFoco.current.isConnected) return;
    ultimoConFoco.current = null;
    if (document.activeElement === document.body)
      contenedor.current?.focus({ preventScroll: true });
  });

  return {
    ref: contenedor,
    tabIndex: -1,
    onFocus: ({ target }: FocusEvent) => {
      ultimoConFoco.current = target;
    },
  };
}
