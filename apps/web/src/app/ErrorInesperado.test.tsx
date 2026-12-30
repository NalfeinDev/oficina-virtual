import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { expect, it, vi } from 'vitest';

import { FALLOS } from '../compartido/errores/fallos';
import { rutas } from './rutas';

vi.mock(import('./PaginaOficina'), () => ({
  PaginaOficina: () => {
    throw new Error('detalle interno');
  },
}));

it('si una página se rompe lo cuenta un agente, sin enseñar el detalle', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const enrutador = createMemoryRouter(rutas, { initialEntries: ['/'] });
  render(<RouterProvider router={enrutador} />);

  expect(await screen.findByText(`«${FALLOS.inesperado.frase}»`)).toBeVisible();
  expect(document.body).not.toHaveTextContent('detalle interno');

  const reload = vi.fn<() => void>();
  vi.stubGlobal('location', { reload });
  await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
  vi.unstubAllGlobals();
  expect(reload).toHaveBeenCalledOnce();
});
