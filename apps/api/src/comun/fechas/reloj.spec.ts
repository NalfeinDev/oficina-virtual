import { afterEach, expect, it, vi } from 'vitest';

import { Reloj } from './reloj.js';

afterEach(() => vi.useRealTimers());

it('da la hora del equipo', () => {
  vi.useFakeTimers({ now: new Date('2026-12-30T22:00:00Z') });

  expect(new Reloj().ahora().toISOString()).toBe('2026-12-30T22:00:00.000Z');
});
