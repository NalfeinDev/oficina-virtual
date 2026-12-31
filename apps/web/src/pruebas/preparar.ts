import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, beforeEach } from 'vitest';

import { simularPreferenciaDeMovimiento } from './movimiento-de-prueba';
import { simularRelojDeFotogramas } from './reloj-de-prueba';
import { servidorSimulado } from './servidor-simulado';

Object.defineProperty(Element.prototype, 'getAnimations', { value: () => [], writable: true });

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
