import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { simularPreferenciaDeMovimiento } from '../../pruebas/movimiento-de-prueba';
import { GESTO } from './gesto';
import { useGestoDeTaparse } from './useGestoDeTaparse';

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

const pintar = () => renderHook(useGestoDeTaparse, { initialProps: false });
const esperar = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

it.each([
  ['taparse', true],
  ['destaparse', false],
] as const)('al %s baja, cambia de imagen en lo más bajo y sube', async (gesto, debeTaparse) => {
  const { result, rerender } = renderHook(useGestoDeTaparse, { initialProps: !debeTaparse });
  const { bajarEnMs, subirEnMs } = GESTO[gesto];

  rerender(debeTaparse);
  await esperar(bajarEnMs - 1);
  expect(result.current.estaTapado).toBe(!debeTaparse);
  expect(result.current.estilo).toMatchObject({
    transform: GESTO.abajo,
    transitionDuration: `${bajarEnMs}ms`,
  });

  await esperar(1);
  expect(result.current.estaTapado).toBe(debeTaparse);
  expect(result.current.estilo).toMatchObject({
    transform: GESTO.arriba,
    transitionDuration: `${subirEnMs}ms`,
  });
});

it('si se arrepiente a medio bajar, sube sin cambiar de imagen y no queda nada pendiente', async () => {
  const { result, rerender } = pintar();
  rerender(true);
  await esperar(GESTO.taparse.bajarEnMs / 2);

  rerender(false);

  expect(result.current.estilo).toMatchObject({ transform: GESTO.arriba });
  await esperar(1000);
  expect(result.current.estaTapado).toBe(false);
  expect(vi.getTimerCount()).toBe(0);
});

it('con menos movimiento cambia al momento y sin gesto', () => {
  simularPreferenciaDeMovimiento(true);
  const { result, rerender } = pintar();

  rerender(true);

  expect(result.current).toMatchObject({ estaTapado: true, estilo: undefined });
});

function pintarConRetraso() {
  const { promise: finished, resolve: terminar } = Promise.withResolvers<void>();
  const elemento = document.createElement('div');
  Object.defineProperty(elemento, 'getAnimations', { value: () => [{ finished }] });
  const pintado = pintar();
  pintado.result.current.gesto.current = elemento;
  return { ...pintado, terminar };
}

describe('si la bajada va con retraso', () => {
  it('no cambia de imagen hasta que termina', async () => {
    const { result, rerender, terminar } = pintarConRetraso();
    rerender(true);
    await esperar(1000);
    expect(result.current.estaTapado).toBe(false);

    terminar();
    await esperar(0);

    expect(result.current.estaTapado).toBe(true);
  });

  it('y se sale del campo antes, no llega a cambiar', async () => {
    const { result, rerender, terminar } = pintarConRetraso();
    rerender(true);
    await esperar(1000);

    rerender(false);
    terminar();
    await esperar(1000);

    expect(result.current.estaTapado).toBe(false);
  });
});
