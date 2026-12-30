import { NOMBRE_APLICACION } from '@oficina/contratos/comun/nombre-aplicacion';
import { render, screen } from '@testing-library/react';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { beforeAll, expect, it } from 'vitest';

import { prepararLienzo } from '../pruebas/preparar-lienzo';
import { rutas } from './rutas';

prepararLienzo();
// Cargar Three.js tarda: si contase como espera de la prueba, fallaría con el equipo ocupado.
beforeAll(() => import('./PaginaOficina'));

it('en la raíz avisa de que está abriendo y enseña la oficina', async () => {
  render(<RouterProvider router={createMemoryRouter(rutas, { initialEntries: ['/'] })} />);

  expect(screen.getByText('Abriendo la oficina…')).toBeVisible();
  expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(NOMBRE_APLICACION);
  expect(screen.getByRole('figure', { name: /nueve zonas/ })).toBeInTheDocument();
});
