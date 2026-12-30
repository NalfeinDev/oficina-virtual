import { afterEach, beforeEach, vi } from 'vitest';

import { ponerColoresDelTema, quitarColoresDelTema } from './colores-de-prueba';

/** jsdom no lo tiene. Sin medidas, el lienzo no llega a pedir WebGL. */
class ObservadorQuieto implements ResizeObserver {
  observe = vi.fn<ResizeObserver['observe']>();
  unobserve = vi.fn<ResizeObserver['unobserve']>();
  disconnect = vi.fn<ResizeObserver['disconnect']>();
}

/** Para las pruebas que pintan la oficina con Testing Library. */
export function prepararLienzo(): void {
  beforeEach(() => {
    vi.stubGlobal('ResizeObserver', ObservadorQuieto);
    ponerColoresDelTema();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    quitarColoresDelTema();
  });
}
