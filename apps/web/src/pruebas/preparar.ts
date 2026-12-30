import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll } from 'vitest';

import { servidorSimulado } from './servidor-simulado';

beforeAll(() => servidorSimulado.listen({ onUnhandledFrame: 'error' }));
afterEach(() => {
  cleanup();
  servidorSimulado.resetHandlers();
});
afterAll(() => servidorSimulado.close());
