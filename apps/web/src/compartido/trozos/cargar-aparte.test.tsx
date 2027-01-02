import { act, render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import { expect, it, vi } from 'vitest';

import { cargarAparte } from './cargar-aparte';

const Saludo = ({ a }: { a: string }) => <p>Hola, {a}</p>;
const pintar = (Aparte: ReturnType<typeof cargarAparte<{ a: string }>>) =>
  render(
    <Suspense fallback="Cargando">
      <Aparte a="Vera" />
    </Suspense>,
  );

it('si no se ha adelantado, se pide al abrirla', async () => {
  const importar = vi.fn<() => Promise<typeof Saludo>>(() => Promise.resolve(Saludo));
  pintar(cargarAparte(importar));
  expect(screen.getByText('Cargando')).toBeVisible();
  await act(async () => {});
  expect(await screen.findByText('Hola, Vera')).toBeVisible();
  expect(importar).toHaveBeenCalledOnce();
});

it('si se ha adelantado, sale a la primera, sin esperas', async () => {
  const Aparte = cargarAparte(() => Promise.resolve(Saludo));
  await Aparte.adelantar();
  pintar(Aparte);
  expect(screen.getByText('Hola, Vera')).toBeVisible();
  expect(screen.queryByText('Cargando')).toBeNull();
});
