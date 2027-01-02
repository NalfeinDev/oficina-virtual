import { useEffect } from 'react';

const CAPA_ENCIMA = [
  'dialog[open]',
  '[data-slot="dialog-content"]',
  '[data-slot="globo"]',
  '[data-slot="cajita"]',
  '[data-slot="ficha"]',
  '[data-slot="selector"]',
  '[data-slot="barra"][data-abierta]',
].join();

export function useTeclaEscape(alPulsar: () => void): void {
  useEffect(() => {
    function escuchar(evento: KeyboardEvent) {
      if (evento.key !== 'Escape' || evento.defaultPrevented) return;
      const ayudaAbierta = document.querySelector<HTMLElement>(':popover-open');
      if (!ayudaAbierta) {
        if (!document.querySelector(CAPA_ENCIMA)) alPulsar();
        return;
      }
      evento.preventDefault();
      ayudaAbierta.hidePopover();
    }

    window.addEventListener('keydown', escuchar, { capture: true });
    return () => window.removeEventListener('keydown', escuchar, { capture: true });
  }, [alPulsar]);
}
