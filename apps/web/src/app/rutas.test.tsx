import { NOMBRE_APLICACION } from '@oficina/contratos/comun/nombre-aplicacion';
import { render, screen } from '@testing-library/react';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { ponerColoresDelTema, quitarColoresDelTema } from '../pruebas/colores-de-prueba';
import { rutas } from './rutas';

/** jsdom no lo tiene. Sin medidas, el lienzo no llega a pedir WebGL. */
class ObservadorQuieto implements ResizeObserver {
  observe = vi.fn<ResizeObserver['observe']>();
  unobserve = vi.fn<ResizeObserver['unobserve']>();
  disconnect = vi.fn<ResizeObserver['disconnect']>();
}

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', ObservadorQuieto);
  ponerColoresDelTema();
});
afterEach(() => {
  vi.unstubAllGlobals();
  quitarColoresDelTema();
});

it('en la raíz avisa de que está abriendo y enseña la oficina', async () => {
  render(<RouterProvider router={createMemoryRouter(rutas, { initialEntries: ['/'] })} />);

  expect(screen.getByText('Abriendo la oficina…')).toBeVisible();
  expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(NOMBRE_APLICACION);
  expect(screen.getByRole('figure', { name: /nueve zonas/ })).toBeInTheDocument();
});
