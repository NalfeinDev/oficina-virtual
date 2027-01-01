import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, beforeEach } from 'vitest';

import { simularPreferenciaDeMovimiento } from './movimiento-de-prueba';
import { simularRelojDeFotogramas } from './reloj-de-prueba';
import { servidorSimulado } from './servidor-simulado';

Object.defineProperty(Element.prototype, 'getAnimations', { value: () => [], writable: true });

Object.assign(HTMLDialogElement.prototype, {
  showModal(this: HTMLDialogElement) {
    this.open = true;
  },
  close(this: HTMLDialogElement) {
    this.open = false;
  },
});

beforeAll(() => servidorSimulado.listen({ onUnhandledFrame: 'error' }));
beforeEach(simularRelojDeFotogramas);
beforeEach(() => {
  simularPreferenciaDeMovimiento(false);
});
afterEach(() => {
  cleanup();
  servidorSimulado.resetHandlers();
});
afterAll(() => servidorSimulado.close());
