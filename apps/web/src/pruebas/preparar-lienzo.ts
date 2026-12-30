import { afterEach, beforeEach, vi } from 'vitest';

import { ponerColoresDelTema, quitarColoresDelTema } from './colores-de-prueba';
import { simularPreferenciaDeMovimiento } from './movimiento-de-prueba';

class ObservadorQuieto implements ResizeObserver {
  observe = vi.fn<ResizeObserver['observe']>();
  unobserve = vi.fn<ResizeObserver['unobserve']>();
  disconnect = vi.fn<ResizeObserver['disconnect']>();
}

export function prepararLienzo(): void {
  beforeEach(() => {
    vi.stubGlobal('ResizeObserver', ObservadorQuieto);
    simularPreferenciaDeMovimiento(false);
    ponerColoresDelTema();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    quitarColoresDelTema();
  });
}
