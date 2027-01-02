import { useEffect } from 'react';

const DONDE_SE_ESCRIBE = 'input:not([type="checkbox"]), textarea, select, [contenteditable]';
const CAPA_ENCIMA = 'dialog[open], [data-slot="dialog-content"], [role="alertdialog"]';

export function useTeclaDeApuntar(alPulsar: () => void): void {
  useEffect(() => {
    function escuchar(evento: KeyboardEvent) {
      const { key, ctrlKey, metaKey, altKey, repeat, target } = evento;
      if (key.toLowerCase() !== 'n' || ctrlKey || metaKey || altKey || repeat) return;
      const estaEscribiendo = target instanceof Element && target.closest(DONDE_SE_ESCRIBE);
      if (estaEscribiendo || document.querySelector(CAPA_ENCIMA)) return;
      evento.preventDefault();
      alPulsar();
    }

    window.addEventListener('keydown', escuchar);
    return () => window.removeEventListener('keydown', escuchar);
  }, [alPulsar]);
}
