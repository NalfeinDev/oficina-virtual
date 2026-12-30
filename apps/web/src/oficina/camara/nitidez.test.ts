import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { crearNitidez } from './nitidez';

let pixelesPorPunto = 1;
const setPixelRatio = vi.fn<(nuevos: number) => void>((nuevos) => {
  pixelesPorPunto = nuevos;
});
const pintarOtraVez = vi.fn<() => void>();

beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  pixelesPorPunto = 1;
});
afterEach(() => {
  vi.useRealTimers();
});

function crear() {
  return crearNitidez({ getPixelRatio: () => pixelesPorPunto, setPixelRatio }, pintarOtraVez);
}

it('al pararse afina una sola vez, y al moverse vuelve a la densidad de la pantalla', () => {
  const nitidez = crear();
  nitidez.alPararse();
  vi.runAllTimers();
  expect(pixelesPorPunto).toBe(2);
  expect(pintarOtraVez).toHaveBeenCalledOnce();

  nitidez.alPararse();
  vi.runAllTimers();
  expect(pintarOtraVez).toHaveBeenCalledOnce();

  nitidez.alMoverse(1);
  expect(pixelesPorPunto).toBe(1);
});

it('no afina entre dos movimientos seguidos', () => {
  const nitidez = crear();
  nitidez.alPararse();
  vi.advanceTimersByTime(200);
  nitidez.alMoverse(1);
  vi.runAllTimers();

  expect(setPixelRatio).not.toHaveBeenCalled();
});

it('con la escena ya cerrada no pinta nada', () => {
  const nitidez = crear();
  nitidez.alPararse();
  nitidez.cancelar();
  vi.runAllTimers();

  expect(pintarOtraVez).not.toHaveBeenCalled();
});
