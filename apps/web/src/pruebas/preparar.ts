import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, beforeEach } from 'vitest';

import { simularRelojDeFotogramas } from './reloj-de-prueba';
import { servidorSimulado } from './servidor-simulado';

beforeAll(() => servidorSimulado.listen({ onUnhandledFrame: 'error' }));
beforeEach(simularRelojDeFotogramas);
afterEach(() => {
  cleanup();
  servidorSimulado.resetHandlers();
});
afterAll(() => servidorSimulado.close());
