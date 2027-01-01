import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { expect, it, vi } from 'vitest';

import { FALLOS } from '../compartido/errores/fallos';
import { rutas } from './rutas';

it('en desarrollo enseña todas las pantallas, y cada una a tamaño completo', async () => {
  const enrutador = createMemoryRouter(rutas, { initialEntries: ['/errores'] });
  render(<RouterProvider router={enrutador} />);
  await screen.findByRole('heading', { name: 'Pantallas de error' });
  expect(screen.getAllByRole('alert')).toHaveLength(Object.keys(FALLOS).length);

  await userEvent.click(screen.getByRole('link', { name: 'sinConexion' }));

  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
    FALLOS.sinConexion.explicacion,
  );
});

it('en la versión publicada no hay galería', async () => {
  vi.stubEnv('DEV', false);
  vi.resetModules();
  const publicadas = await import('./rutas');
  vi.unstubAllEnvs();

  const direcciones = publicadas.rutas.flatMap(({ children }) => children?.map(({ path }) => path));
  expect(direcciones).toEqual([
    '/entrar',
    '/alta',
    '/contrasena-olvidada',
    '/restablecer',
    undefined,
    '*',
  ]);
});
