import { useEffect, useEffectEvent, useRef } from 'react';

export function useALaVista(mensaje: string | undefined) {
  const bloque = useRef<HTMLDivElement>(null);

  const mostrar = () => {
    const tieneElFoco = bloque.current?.contains(document.activeElement);
    if (tieneElFoco) bloque.current?.scrollIntoView({ block: 'nearest' });
  };
  const alCambiarElHueco = useEffectEvent(() => {
    if (window.visualViewport?.scale === 1) mostrar();
  });
  const alSalirUnMensaje = useEffectEvent(mostrar);

  useEffect(() => {
    if (mensaje) alSalirUnMensaje();
  }, [mensaje]);

  useEffect(() => {
    const avisar = () => alCambiarElHueco();
    window.visualViewport?.addEventListener('resize', avisar);
    return () => window.visualViewport?.removeEventListener('resize', avisar);
  }, []);

  return { ref: bloque, onAnimationEnd: mostrar };
}
