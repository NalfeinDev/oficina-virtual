import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, beforeEach } from 'vitest';

import { simularPreferenciaDeMovimiento } from './movimiento-de-prueba';
import { ObservadorQuieto } from './observador-quieto';
import { simularRelojDeFotogramas } from './reloj-de-prueba';
import { servidorSimulado } from './servidor-simulado';
import { vaciarOficinaSimulada } from './tareas-simuladas';
import { simularVentanaDeOrdenador } from './ventana-estrecha';

Object.assign(Element.prototype, { scrollIntoView: () => {}, scrollBy: () => {} });
Object.defineProperty(Element.prototype, 'getAnimations', { value: () => [], writable: true });

Object.assign(globalThis, { ResizeObserver: ObservadorQuieto });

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
beforeEach(simularVentanaDeOrdenador);
beforeEach(() => {
  simularPreferenciaDeMovimiento(false);
});
afterEach(() => {
  cleanup();
  servidorSimulado.resetHandlers();
  vaciarOficinaSimulada();
});
afterAll(() => servidorSimulado.close());
