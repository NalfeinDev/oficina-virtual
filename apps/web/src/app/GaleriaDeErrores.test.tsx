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
  const { SinSesion } = await import('./SinSesion');
  vi.unstubAllEnvs();

  const publicas = publicadas.rutas.flatMap(({ children }) => children ?? []);
  const sinSesion = publicas.find(({ Component }) => Component === SinSesion);
  expect(publicas.map(({ path }) => path)).toEqual([undefined, undefined, '*']);
  expect(sinSesion?.children?.map(({ path }) => path)).toEqual([
    '/entrar',
    '/sesion-caducada',
    '/alta',
    '/contrasena-olvidada',
    '/restablecer',
  ]);
});
