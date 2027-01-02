import { act, render, screen } from '@testing-library/react';
import { use } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { ConEsqueleto, MS_COMO_MINIMO, MS_SIN_ENSENARLO } from './ConEsqueleto';

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

async function pintar() {
  const { promise, resolve } = Promise.withResolvers<string>();
  const Datos = () => <p>{use(promise)}</p>;
  await act(async () =>
    render(
      <ConEsqueleto esqueleto={<p>Esqueleto</p>}>
        <Datos />
      </ConEsqueleto>,
    ),
  );
  return {
    llegar: () => act(async () => resolve('Datos')),
    pasar: (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms)),
  };
}

const seVeElEsqueleto = () => screen.queryByText('Esqueleto') !== null;

it('si llega antes de 200 ms, el esqueleto no sale', async () => {
  const { llegar, pasar } = await pintar();
  await pasar(MS_SIN_ENSENARLO - 1);
  await llegar();
  await pasar(MS_COMO_MINIMO * 2);
  expect(seVeElEsqueleto()).toBe(false);
  expect(screen.getByText('Datos')).toBeVisible();
});

it('si sale, dura al menos 300 ms aunque los datos lleguen enseguida', async () => {
  const { llegar, pasar } = await pintar();
  await pasar(MS_SIN_ENSENARLO);
  expect(seVeElEsqueleto()).toBe(true);
  expect(screen.getByRole('status')).toHaveTextContent('Cargando…');

  await pasar(1);
  await llegar();
  await pasar(MS_COMO_MINIMO - 2);
  expect(seVeElEsqueleto()).toBe(true);
  await pasar(MS_COMO_MINIMO);
  expect(seVeElEsqueleto()).toBe(false);
  expect(screen.getByText('Datos')).toBeVisible();
});

it('mientras no lleguen, sigue puesto', async () => {
  const { llegar, pasar } = await pintar();
  await pasar(5_000);
  expect(seVeElEsqueleto()).toBe(true);
  await llegar();
  await pasar(MS_COMO_MINIMO);
  expect(seVeElEsqueleto()).toBe(false);
});
