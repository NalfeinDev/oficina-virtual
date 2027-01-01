import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { esperarAQueAcabeLaCarga } from './esperar-a-que-acabe-la-carga';

const alAcabar = vi.fn<() => void>();

beforeEach(() => {
  vi.useFakeTimers();
  alAcabar.mockClear();
  vi.spyOn(document, 'readyState', 'get').mockReturnValue('loading');
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

it('mientras la página carga no avisa; al acabar, sí', () => {
  esperarAQueAcabeLaCarga(alAcabar);
  vi.advanceTimersByTime(60_000);
  expect(alAcabar).not.toHaveBeenCalled();

  window.dispatchEvent(new Event('load'));
  vi.runAllTimers();
  expect(alAcabar).toHaveBeenCalledOnce();
});

it('si se deja de esperar, ya no avisa', () => {
  const dejarDeEsperar = esperarAQueAcabeLaCarga(alAcabar);
  window.dispatchEvent(new Event('load'));
  dejarDeEsperar();
  vi.runAllTimers();

  expect(alAcabar).not.toHaveBeenCalled();
});
