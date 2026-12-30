import { useEffect } from 'react';

export function useTeclaEscape(alPulsar: () => void): void {
  useEffect(() => {
    function escuchar({ key, defaultPrevented }: KeyboardEvent) {
      const cierraOtraCosa = document.querySelector(':popover-open') !== null;
      if (key === 'Escape' && !defaultPrevented && !cierraOtraCosa) alPulsar();
    }

    window.addEventListener('keydown', escuchar);
    return () => window.removeEventListener('keydown', escuchar);
  }, [alPulsar]);
}
