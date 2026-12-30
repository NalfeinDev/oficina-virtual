import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { simularPreferenciaDeMovimiento } from '../../pruebas/movimiento-de-prueba';
import { usePrefiereMenosMovimiento } from './usePrefiereMenosMovimiento';

afterEach(() => {
  vi.unstubAllGlobals();
});

it('sigue la preferencia del sistema, también si cambia con la página abierta', () => {
  const preferencia = simularPreferenciaDeMovimiento(false);
  const { result } = renderHook(usePrefiereMenosMovimiento);
  expect(result.current).toBe(false);

  act(() => preferencia.cambiar(true));

  expect(result.current).toBe(true);
});
