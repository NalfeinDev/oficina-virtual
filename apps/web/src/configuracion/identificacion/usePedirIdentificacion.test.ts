import { act, renderHook } from '@testing-library/react';
import { expect, it } from 'vitest';

import { usePedirIdentificacion } from './usePedirIdentificacion';

it.each([true, false])(
  'dos acciones a la vez comparten un solo diálogo (%s)',
  async (respuesta) => {
    const { result } = renderHook(usePedirIdentificacion);
    expect(result.current.estaAbierto).toBe(false);

    const respuestas: Promise<boolean>[] = [];
    act(() => {
      respuestas.push(result.current.pedir(), result.current.pedir());
    });
    expect(result.current.estaAbierto).toBe(true);
    act(() => result.current.terminar(respuesta));

    expect(await Promise.all(respuestas)).toEqual([respuesta, respuesta]);
    expect(result.current.estaAbierto).toBe(false);
  },
);
