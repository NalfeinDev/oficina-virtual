import { useEffect } from 'react';

export function useTeclaEscape(alPulsar: () => void): void {
  useEffect(() => {
    function escuchar(evento: KeyboardEvent) {
      if (evento.key !== 'Escape' || evento.defaultPrevented) return;
      const ayudaAbierta = document.querySelector<HTMLElement>(':popover-open');
      if (!ayudaAbierta) {
        alPulsar();
        return;
      }
      evento.preventDefault();
      ayudaAbierta.hidePopover();
    }

    window.addEventListener('keydown', escuchar, { capture: true });
    return () => window.removeEventListener('keydown', escuchar, { capture: true });
  }, [alPulsar]);
}
