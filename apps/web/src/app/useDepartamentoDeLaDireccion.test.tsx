import { act, renderHook } from '@testing-library/react';
import { MemoryRouter, useNavigate } from 'react-router';
import { expect, it } from 'vitest';

import { useDepartamentoDeLaDireccion } from './useDepartamentoDeLaDireccion';

it('abrir una ficha no cuenta como un viaje nuevo', async () => {
  const { result } = renderHook(
    () => ({ ...useDepartamentoDeLaDireccion(), navegar: useNavigate() }),
    { wrapper: MemoryRouter },
  );
  const alEmpezar = result.current.claveDelViaje;
  await act(() => result.current.navegar('/?tarea=una'));
  expect(result.current.claveDelViaje).toBe(alEmpezar);

  await act(() => result.current.navegar('/'));
  expect(result.current.claveDelViaje).not.toBe(alEmpezar);
});
