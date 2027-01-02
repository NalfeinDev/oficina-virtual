import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { useMomento } from './useMomento';

afterEach(() => {
  vi.useRealTimers();
});

it('a medianoche cambia de día sin recargar', () => {
  vi.useFakeTimers({ now: new Date('2026-12-31T22:59:30Z') });
  const { result } = renderHook(useMomento);
  expect(result.current).toEqual({ dia: '2026-12-31', hora: '23:59' });

  act(() => {
    vi.advanceTimersByTime(60_000);
  });

  expect(result.current).toEqual({ dia: '2027-01-01', hora: '00:00' });
});
