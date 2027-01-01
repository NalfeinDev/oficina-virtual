import { afterEach, beforeEach, vi } from 'vitest';

import { ponerColoresDelTema, quitarColoresDelTema } from './colores-de-prueba';
import { simularPreferenciaDeMovimiento } from './movimiento-de-prueba';

export function prepararLienzo(): void {
  beforeEach(() => {
    simularPreferenciaDeMovimiento(false);
    ponerColoresDelTema();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    quitarColoresDelTema();
  });
}
