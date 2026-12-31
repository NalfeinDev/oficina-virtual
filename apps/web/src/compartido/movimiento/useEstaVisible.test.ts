import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { useEstaVisible } from './useEstaVisible';

afterEach(() => {
  vi.restoreAllMocks();
});

it('sabe si la pestaña está a la vista, también cuando cambia', () => {
  const oculta = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
  const { result } = renderHook(useEstaVisible);
  expect(result.current).toBe(true);

  oculta.mockReturnValue(true);
  act(() => {
    document.dispatchEvent(new Event('visibilitychange'));
  });

  expect(result.current).toBe(false);
});
