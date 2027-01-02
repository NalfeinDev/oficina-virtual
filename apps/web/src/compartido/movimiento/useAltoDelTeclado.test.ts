import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { useAltoDelTeclado } from './useAltoDelTeclado';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('sin saber lo que se ve, no hay teclado', () => {
  vi.stubGlobal('visualViewport', undefined);
  expect(renderHook(useAltoDelTeclado).result.current).toBe(0);
});

it('lo que tapa por abajo es el teclado, salvo si es poco o hay zoom', () => {
  const visible = Object.assign(new EventTarget(), { scale: 1, height: 800, offsetTop: 0 });
  vi.stubGlobal('visualViewport', visible);
  vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(800);
  const { result } = renderHook(useAltoDelTeclado);
  const cambiar = (nuevo: Partial<typeof visible>) =>
    act(() => {
      Object.assign(visible, nuevo);
      visible.dispatchEvent(new Event('resize'));
    });

  cambiar({ height: 499.6 });
  expect(result.current).toBe(300);
  cambiar({ scale: 2 });
  expect(result.current).toBe(0);
  cambiar({ scale: 1, height: 740 });
  expect(result.current).toBe(0);
});
